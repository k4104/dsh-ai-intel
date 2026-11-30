import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createCollectors } from '../src/collectors/index.js';
import { dedupe } from '../src/dedupe.js';
import { normalizeRaw } from '../src/normalize.js';
import { scoreItems } from '../src/rank.js';
import { Store } from '../src/store.js';

const dir = await mkdtemp(join(tmpdir(), 'ai-intel-smoke-'));
const log = {
  info: (...args) => console.log('[info]', ...args),
  warn: (...args) => console.warn('[warn]', ...args),
};

try {
  const store = await Store.open({ dir, logger: log });
  const collectors = createCollectors();
  const all = [];

  for (const collector of collectors) {
    const started = Date.now();
    try {
      const raw = await collector.collect({
        signal: AbortSignal.timeout(45_000),
        logger: log,
        credentials: null,
        store,
      });
      const normalized = raw.map((item) => normalizeRaw(item)).filter(Boolean);
      console.log(`${collector.id}: raw=${raw.length} normalized=${normalized.length} ${Date.now() - started}ms`);
      all.push(...normalized);
    } catch (error) {
      console.warn(`${collector.id}: failed after ${Date.now() - started}ms (${error?.message || error})`);
    }
  }

  const deduped = dedupe(all);
  scoreItems(deduped);
  const result = store.addItems(deduped);
  await store.flush();
  console.log('store:', { size: store.size(), ...result, counts: store.counts() });

  const policy = store.query({ board: 'policy', sort: 'latest', limit: 3 });
  const dsh = store.query({ board: 'dsh', sort: 'weekly', limit: 3 });
  console.log('policy total:', policy.total, policy.items.map((item) => item.title));
  console.log('dsh weekly total:', dsh.total, dsh.items.map((item) => `${item.title} +${item.metrics?.starsDelta7d ?? 0}/周`));

  await store.markReadAll();
  await store.saveState();
  console.log('unread after markRead:', store.unreadCount());
} finally {
  await rm(dir, { recursive: true, force: true });
}
