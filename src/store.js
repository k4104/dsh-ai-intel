import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ITEMS_FILE = 'items.jsonl';
const STATE_FILE = 'state.json';
const SUMMARIES_FILE = 'summaries.json';
const FAVORITES_FILE = 'favorites.json';
const GENERIC_TAGS = new Set([
  'HN', 'Reddit', 'GitHub', 'RSS', 'DSH 插件', '政策',
  'AI 建模', 'AI PCB', 'AI 编程', '新仓库', '其他',
]);

function defaultState() {
  return {
    version: 1,
    lastRunAt: null,
    lastReadAt: null,
    sources: {},
    lastRun: null,
  };
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseTime(value) {
  const time = Date.parse(value || '');
  return Number.isFinite(time) ? time : 0;
}

function mergeMetrics(existing, incoming) {
  if (!incoming) return existing;
  const out = { ...(existing || {}) };
  for (const [key, value] of Object.entries(incoming)) {
    const number = Number(value);
    if (!Number.isFinite(number)) continue;
    if (!Number.isFinite(Number(out[key])) || number > Number(out[key])) out[key] = number;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function mergeItem(existing, incoming) {
  existing.tags = [...new Set([...(existing.tags || []), ...(incoming.tags || [])])].slice(0, 12);
  if (Array.isArray(incoming.boards) || Array.isArray(existing.boards)) {
    existing.boards = [...new Set([
      existing.board,
      ...(existing.boards || []),
      ...(incoming.boards || [incoming.board]),
    ])].filter(Boolean);
  }
  const also = Array.isArray(existing.alsoFrom) ? existing.alsoFrom.slice() : [];
  if (incoming.source?.id && incoming.source.id !== existing.source?.id
    && !also.some((source) => source.id === incoming.source.id)) {
    also.push(incoming.source);
  }
  existing.alsoFrom = also.slice(0, 5);
  existing.metrics = mergeMetrics(existing.metrics, incoming.metrics);
  if ((incoming.description || '').length > (existing.description || '').length) {
    existing.description = incoming.description;
    existing.rawHash = incoming.rawHash;
  }
  if (incoming.publishedAt && (!existing.publishedAt || parseTime(incoming.publishedAt) < parseTime(existing.publishedAt))) {
    existing.publishedAt = incoming.publishedAt;
  }
}

async function writeJsonAtomic(path, value) {
  const temp = `${path}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  await rename(temp, path);
}

export class Store {
  #favoriteProfile = null;

  constructor(dir, logger) {
    this.dir = dir;
    this.logger = logger;
    this.items = new Map();
    this.summaries = new Map();
    this.summaryPending = new Set();
    this.summaryFailed = new Map();
    this.favorites = new Set();
    this.state = defaultState();
  }

  static async open({ dir, logger }) {
    await mkdir(dir, { recursive: true, mode: 0o700 });
    const store = new Store(dir, logger);
    await store.load();
    return store;
  }

  async load() {
    await this.loadItems();
    await this.loadState();
    await this.loadSummaries();
    await this.loadFavorites();
  }

  async loadItems() {
    let text;
    try {
      text = await readFile(join(this.dir, ITEMS_FILE), 'utf8');
    } catch (error) {
      if (error?.code !== 'ENOENT') this.logger?.warn?.('AI Intel: unable to read items', error?.message ?? error);
      return;
    }
    let skipped = 0;
    for (const line of text.split('\n')) {
      const trimmed = line.replace(/^﻿/, '').trim();
      if (!trimmed) continue;
      try {
        const item = JSON.parse(trimmed);
        if (item && typeof item.id === 'string') this.items.set(item.id, item);
      } catch {
        skipped += 1;
      }
    }
    if (skipped > 0) this.logger?.warn?.(`AI Intel: skipped ${skipped} malformed item line(s)`);
  }

  async loadState() {
    let parsed;
    try {
      parsed = JSON.parse(await readFile(join(this.dir, STATE_FILE), 'utf8'));
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        this.logger?.warn?.('AI Intel: state.json is invalid; starting fresh', error?.message ?? error);
        try {
          await rename(join(this.dir, STATE_FILE), join(this.dir, `${STATE_FILE}.corrupt-${Date.now()}`));
        } catch {
          // Ignore: the original read already failed.
        }
      }
      this.state = defaultState();
      return;
    }
    this.state = {
      ...defaultState(),
      ...(isRecord(parsed) ? parsed : {}),
      sources: isRecord(parsed?.sources) ? parsed.sources : {},
    };
  }

  async loadSummaries() {
    let parsed;
    try {
      parsed = JSON.parse(await readFile(join(this.dir, SUMMARIES_FILE), 'utf8'));
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        this.logger?.warn?.('AI Intel: summaries.json is invalid; starting fresh', error?.message ?? error);
        try {
          await rename(join(this.dir, SUMMARIES_FILE), join(this.dir, `${SUMMARIES_FILE}.corrupt-${Date.now()}`));
        } catch {
          // Ignore: the original read already failed.
        }
      }
      return;
    }
    if (!isRecord(parsed)) return;
    for (const [id, record] of Object.entries(parsed)) {
      if (typeof id !== 'string' || !isRecord(record) || typeof record.text !== 'string') continue;
      this.summaries.set(id, {
        text: record.text,
        model: typeof record.model === 'string' ? record.model : '',
        provider: typeof record.provider === 'string' ? record.provider : '',
        createdAt: typeof record.createdAt === 'string' ? record.createdAt : '',
        hash: typeof record.hash === 'string' ? record.hash : '',
      });
    }
  }

  async loadFavorites() {
    let parsed;
    try {
      parsed = JSON.parse(await readFile(join(this.dir, FAVORITES_FILE), 'utf8'));
    } catch (error) {
      if (error?.code !== 'ENOENT') {
        this.logger?.warn?.('AI Intel: favorites.json is invalid; starting fresh', error?.message ?? error);
      }
      return;
    }
    if (!Array.isArray(parsed)) return;
    for (const id of parsed) {
      if (typeof id === 'string' && id) this.favorites.add(id);
    }
  }

  async saveFavorites() {
    await writeJsonAtomic(
      join(this.dir, FAVORITES_FILE),
      [...this.favorites].sort(),
    );
  }

  favoriteCount() {
    return this.favorites.size;
  }

  isFavorite(id) {
    return this.favorites.has(id);
  }

  async toggleFavorite(id) {
    if (!this.items.has(id)) {
      const error = new Error('Item not found');
      error.code = 'not-found';
      throw error;
    }
    const favorite = !this.favorites.has(id);
    if (favorite) this.favorites.add(id);
    else this.favorites.delete(id);
    this.#favoriteProfile = null;
    await this.saveFavorites();
    return { id, favorite };
  }

  #profile() {
    if (this.#favoriteProfile) return this.#favoriteProfile;
    const tags = new Map();
    const sources = new Map();
    const boards = new Map();
    for (const id of this.favorites) {
      const item = this.items.get(id);
      if (!item) continue;
      for (const tag of item.tags || []) {
        if (GENERIC_TAGS.has(tag)) continue;
        tags.set(tag, (tags.get(tag) || 0) + 1);
      }
      if (item.source?.id) sources.set(item.source.id, (sources.get(item.source.id) || 0) + 1);
      for (const board of new Set([item.board, ...(item.boards || [])].filter(Boolean))) {
        boards.set(board, (boards.get(board) || 0) + 1);
      }
    }
    this.#favoriteProfile = { tags, sources, boards };
    return this.#favoriteProfile;
  }

  #relatedScore(item) {
    if (this.favorites.size === 0) return 0;
    const profile = this.#profile();
    let score = 0;
    for (const tag of item.tags || []) {
      if (profile.tags.has(tag)) score += 3;
    }
    if (item.source?.id && profile.sources.has(item.source.id)) score += 1;
    for (const board of new Set([item.board, ...(item.boards || [])].filter(Boolean))) {
      if (profile.boards.has(board)) score += 1;
    }
    return score;
  }

  favoritePriority(item) {
    if (this.favorites.has(item.id)) return 2;
    return this.#relatedScore(item) >= 3 ? 1 : 0;
  }

  getSummaryRecord(id) {
    return this.summaries.get(id) || null;
  }

  putSummary(id, record) {
    this.summaries.set(id, record);
    this.summaryPending.delete(id);
    this.summaryFailed.delete(id);
  }

  markSummaryPending(id) {
    this.summaryPending.add(id);
    this.summaryFailed.delete(id);
  }

  markSummaryFailed(id, message) {
    this.summaryPending.delete(id);
    this.summaryFailed.set(id, String(message || 'summary-failed').slice(0, 300));
  }

  async flushSummaries() {
    const body = `${JSON.stringify(Object.fromEntries(this.summaries), null, 2)}\n`;
    const path = join(this.dir, SUMMARIES_FILE);
    const temp = `${path}.tmp-${process.pid}-${Date.now()}`;
    await writeFile(temp, body, { encoding: 'utf8', mode: 0o600 });
    await rename(temp, path);
  }

  decorateItem(item) {
    const record = this.summaries.get(item.id);
    const ready = Boolean(record && record.hash && record.hash === item.rawHash);
    let summaryState = 'none';
    if (ready) summaryState = 'ready';
    else if (this.summaryPending.has(item.id)) summaryState = 'pending';
    else if (this.summaryFailed.has(item.id)) summaryState = 'failed';
    const favorite = this.favorites.has(item.id);
    return {
      ...item,
      summaryState,
      favorite,
      related: !favorite && this.#relatedScore(item) >= 3,
      ...(ready ? {
        summary: record.text,
        summaryModel: record.model,
        summaryCreatedAt: record.createdAt,
      } : {}),
      ...(summaryState === 'failed' ? { summaryError: this.summaryFailed.get(item.id) } : {}),
    };
  }

  size() {
    return this.items.size;
  }

  getItem(id) {
    const item = this.items.get(id);
    return item ? this.decorateItem(item) : null;
  }

  /** Add normalized items and merge duplicates already in the store. */
  addItems(items) {
    this.#favoriteProfile = null;
    let added = 0;
    let updated = 0;
    for (const item of items) {
      if (!item?.id) continue;
      const existing = this.items.get(item.id);
      if (existing) {
        mergeItem(existing, item);
        updated += 1;
      } else {
        this.items.set(item.id, item);
        added += 1;
      }
    }
    return { added, updated };
  }

  async flush() {
    const lines = [...this.items.values()].map((item) => JSON.stringify(item));
    const body = lines.length > 0 ? `${lines.join('\n')}\n` : '';
    const path = join(this.dir, ITEMS_FILE);
    const temp = `${path}.tmp-${process.pid}-${Date.now()}`;
    await writeFile(temp, body, { encoding: 'utf8', mode: 0o600 });
    await rename(temp, path);
  }

  async saveState() {
    await writeJsonAtomic(join(this.dir, STATE_FILE), this.state);
  }

  setSourceState(id, patch) {
    const previous = this.state.sources[id] || {};
    this.state.sources[id] = { ...previous, ...patch };
  }

  setLastRun({ runId, trigger, startedAt, finishedAt, stats }) {
    this.state.lastRunAt = finishedAt;
    this.state.lastRun = {
      runId,
      trigger,
      startedAt,
      finishedAt,
      ...(stats && typeof stats === 'object' ? { stats } : {}),
    };
  }

  markReadAll() {
    this.state.lastReadAt = new Date().toISOString();
    return this.state.lastReadAt;
  }

  unreadCount() {
    if (!this.state.lastReadAt) return this.items.size;
    const lastRead = parseTime(this.state.lastReadAt);
    let count = 0;
    for (const item of this.items.values()) {
      if (parseTime(item.fetchedAt) > lastRead) count += 1;
    }
    return count;
  }

  counts() {
    const out = { all: this.items.size };
    for (const item of this.items.values()) {
      const boards = new Set([item.board, ...(Array.isArray(item.boards) ? item.boards : [])]);
      for (const board of boards) {
        if (typeof board === 'string' && board) out[board] = (out[board] || 0) + 1;
      }
    }
    return out;
  }

  countBySource(id) {
    let count = 0;
    for (const item of this.items.values()) {
      if (item.source?.id === id) count += 1;
    }
    return count;
  }

  snapshotPath(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
      throw new Error('invalid snapshot date');
    }
    return join(this.dir, 'snapshots', 'github', `${date}.json`);
  }

  async getSnapshot(date) {
    try {
      const parsed = JSON.parse(await readFile(this.snapshotPath(date), 'utf8'));
      return parsed && typeof parsed === 'object' && parsed.repos && typeof parsed.repos === 'object'
        ? parsed
        : null;
    } catch {
      return null;
    }
  }

  async putSnapshot(date, repos) {
    const path = this.snapshotPath(date);
    await mkdir(join(this.dir, 'snapshots', 'github'), { recursive: true, mode: 0o700 });
    await writeJsonAtomic(path, { date, repos });
  }

  async pruneSnapshots(keepDays = 14) {
    const dir = join(this.dir, 'snapshots', 'github');
    let names;
    try {
      names = await readdir(dir);
    } catch {
      return 0;
    }
    const days = Math.max(1, Math.min(365, Number(keepDays) || 14));
    const cutoff = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
    let removed = 0;
    for (const name of names) {
      if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(name)) continue;
      if (name.slice(0, 10) >= cutoff) continue;
      try {
        await unlink(join(dir, name));
        removed += 1;
      } catch {
        // Ignore a snapshot that another process already removed.
      }
    }
    return removed;
  }

  query({ board, subBoard, tag, query, sort = 'latest', limit = 20, offset = 0 } = {}) {
    let items = [...this.items.values()];
    if (board && board !== 'all') {
      items = items.filter((item) => item.board === board
        || (Array.isArray(item.boards) && item.boards.includes(board)));
    }
    if (subBoard) items = items.filter((item) => item.subBoard === subBoard);
    if (tag) items = items.filter((item) => Array.isArray(item.tags) && item.tags.includes(tag));

    const text = typeof query === 'string' ? query.trim().toLowerCase() : '';
    if (text) {
      const tokens = text.split(/\s+/).filter(Boolean);
      items = items.filter((item) => {
        const haystack = `${item.title || ''} ${item.description || ''} ${(item.tags || []).join(' ')} ${item.source?.name || ''}`.toLowerCase();
        return tokens.every((token) => haystack.includes(token));
      });
    }

    const byLatest = (a, b) => parseTime(b.publishedAt || b.fetchedAt) - parseTime(a.publishedAt || a.fetchedAt);
    const byScore = (a, b) => (Number(b.score) || 0) - (Number(a.score) || 0);
    if (sort === 'weekly') {
      items.sort((a, b) => {
        const delta = (Number(b.metrics?.starsDelta7d) || 0) - (Number(a.metrics?.starsDelta7d) || 0);
        return delta || (Number(b.metrics?.stars) || 0) - (Number(a.metrics?.stars) || 0) || byScore(a, b);
      });
    } else if (sort === 'stars') {
      items.sort((a, b) => {
        const stars = (Number(b.metrics?.stars) || 0) - (Number(a.metrics?.stars) || 0);
        return stars || (Number(b.metrics?.starsDelta7d) || 0) - (Number(a.metrics?.starsDelta7d) || 0) || byScore(a, b);
      });
    } else if (sort === 'hot') {
      items.sort((a, b) => byScore(a, b) || byLatest(a, b));
    } else {
      items.sort(byLatest);
    }

    if (this.favorites.size > 0 && (sort === 'latest' || sort === 'hot')) {
      const priorities = new Map(items.map((item) => [item.id, this.favoritePriority(item)]));
      items.sort((a, b) => (priorities.get(b.id) || 0) - (priorities.get(a.id) || 0));
    }

    const total = items.length;
    const safeLimit = Math.max(1, Math.min(100, Number(limit) || 20));
    const safeOffset = Math.max(0, Math.min(10_000, Number(offset) || 0));
    return {
      items: items.slice(safeOffset, safeOffset + safeLimit).map((item) => this.decorateItem(item)),
      total,
      hasMore: safeOffset + safeLimit < total,
    };
  }
}
