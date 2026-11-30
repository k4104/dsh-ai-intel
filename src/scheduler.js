import { dedupe } from './dedupe.js';
import { normalizeRaw } from './normalize.js';
import { scoreItems } from './rank.js';

function errorMessage(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}

export class Scheduler {
  #timer = null;
  #running = null;
  #stopped = false;

  constructor({ store, settings, collectors, logger, credentials, summarizer }) {
    this.store = store;
    this.settings = settings;
    this.collectors = collectors;
    this.logger = logger;
    this.credentials = credentials;
    this.summarizer = summarizer;
  }

  start() {
    this.#stopped = false;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = setTimeout(() => this.run('startup'), 5_000);
  }

  /** Rebuild the timer after a refresh-interval setting change. */
  reschedule() {
    if (this.#stopped || this.#running) return;
    if (!this.store.state.lastRunAt) return;
    this.#scheduleNext();
  }

  stop() {
    this.#stopped = true;
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
    this.#running?.controller?.abort();
    this.#running = null;
    this.summarizer?.stop?.();
  }

  status() {
    return {
      running: Boolean(this.#running),
      runId: this.#running?.runId ?? null,
      lastRunAt: this.store.state.lastRunAt,
      sources: this.collectors.map((collector) => {
        const state = this.store.state.sources[collector.id] || {};
        return {
          id: collector.id,
          name: collector.name || collector.id,
          state: state.state || 'idle',
          lastRunAt: state.lastRunAt || null,
          lastSuccessAt: state.lastSuccessAt || null,
          lastError: state.lastError || null,
          itemCount: this.store.countBySource(collector.id),
          backoffUntil: state.backoffUntil || null,
        };
      }),
    };
  }

  run(trigger = 'timer') {
    if (this.#running) {
      return { runId: this.#running.runId, started: false };
    }
    const runId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const controller = new AbortController();
    this.#running = { runId, controller };

    void this.#execute({ runId, controller, trigger, force: trigger === 'manual' })
      .catch((error) => {
        this.logger?.warn?.('AI Intel: collection run failed', errorMessage(error));
      })
      .finally(() => {
        if (this.#running?.runId === runId) this.#running = null;
        if (!this.#stopped) this.#scheduleNext();
      });

    return { runId, started: true };
  }

  #scheduleNext() {
    if (this.#stopped) return;
    if (this.#timer) clearTimeout(this.#timer);
    const minutes = Math.max(1, Math.min(1440, Number(this.settings.refreshIntervalMinutes) || 15));
    this.#timer = setTimeout(() => this.run('timer'), minutes * 60_000);
  }

  async #execute({ runId, controller, trigger, force = false }) {
    const startedAt = new Date().toISOString();
    const nowMs = Date.now();
    const enabled = this.collectors.filter((collector) => (
      this.settings.sources?.[collector.id] ?? collector.defaultEnabled !== false
    ));
    const disabled = this.collectors.filter((collector) => !enabled.includes(collector));
    for (const collector of disabled) {
      this.store.setSourceState(collector.id, {
        state: 'disabled',
        lastRunAt: startedAt,
        itemCount: this.store.countBySource(collector.id),
      });
    }

    const due = [];
    const skipped = [];
    for (const collector of enabled) {
      const lastSuccess = Date.parse(this.store.state.sources[collector.id]?.lastSuccessAt || '');
      const interval = Math.max(0, Number(collector.minIntervalMs) || 0);
      const hasItems = this.store.countBySource(collector.id) > 0;
      if (!force && hasItems && Number.isFinite(lastSuccess) && interval > 0 && nowMs - lastSuccess < interval) {
        skipped.push(collector);
      } else {
        due.push(collector);
      }
    }

    const results = await Promise.all(due.map(async (collector) => {
      try {
        const rawItems = await collector.collect({
          settings: this.settings,
          signal: controller.signal,
          logger: this.logger,
          store: this.store,
          credentials: this.credentials,
        });
        const items = rawItems
          .map((raw) => normalizeRaw(raw))
          .filter(Boolean);
        return { collector, items };
      } catch (error) {
        return { collector, error };
      }
    }));

    if (this.#stopped) return;

    const all = [];
    const stats = { sources: {}, items: 0, added: 0, updated: 0 };
    for (const result of results) {
      const { collector } = result;
      if (result.error) {
        const message = errorMessage(result.error).slice(0, 300);
        this.store.setSourceState(collector.id, {
          state: 'failed',
          lastRunAt: startedAt,
          lastError: message,
          itemCount: this.store.countBySource(collector.id),
        });
        stats.sources[collector.id] = { state: 'failed', error: message };
        this.logger?.warn?.(`AI Intel: source ${collector.id} failed`, message);
      } else {
        all.push(...result.items);
        this.store.setSourceState(collector.id, {
          state: 'ok',
          lastRunAt: startedAt,
          lastSuccessAt: startedAt,
          lastError: null,
        });
        stats.sources[collector.id] = { state: 'ok', items: result.items.length };
      }
    }

    for (const collector of skipped) {
      stats.sources[collector.id] = { state: 'skipped', reason: 'interval' };
    }

    const deduped = dedupe(all);
    scoreItems(deduped);
    const { added, updated } = this.store.addItems(deduped);
    // Existing items can receive updated metrics from this run; refresh every score.
    scoreItems([...this.store.items.values()]);

    await this.store.flush();

    for (const collector of this.collectors) {
      this.store.setSourceState(collector.id, {
        itemCount: this.store.countBySource(collector.id),
      });
    }

    const finishedAt = new Date().toISOString();
    stats.items = deduped.length;
    stats.added = added;
    stats.updated = updated;
    stats.force = force;
    this.store.setLastRun({ runId, trigger, startedAt, finishedAt, stats });
    try {
      await this.store.pruneSnapshots(14);
    } catch (error) {
      this.logger?.warn?.('AI Intel: unable to prune GitHub snapshots', errorMessage(error));
    }
    await this.store.saveState();
    this.summarizer?.enqueueTop?.();

    this.logger?.info?.(
      `AI Intel: run ${runId} finished (${trigger}); ${stats.items} items, ${added} added, ${updated} updated`,
    );
  }
}
