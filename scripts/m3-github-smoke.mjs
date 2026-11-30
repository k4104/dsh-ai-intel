import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { GithubCollector } from '../src/collectors/github.js';
import { Store } from '../src/store.js';

const dir = await mkdtemp(join(tmpdir(), 'ai-intel-github-'));
const logger = {
  info: (...args) => console.log('[info]', ...args),
  warn: (...args) => console.warn('[warn]', ...args),
};

try {
  const store = await Store.open({ dir, logger });
  const collector = new GithubCollector();
  const started = Date.now();
  const raw = await collector.collect({
    signal: AbortSignal.timeout(180_000),
    store,
    logger,
    credentials: undefined,
  });
  console.log('items:', raw.length, 'in', Date.now() - started, 'ms');
  console.log('domains:', raw.reduce((acc, item) => {
    for (const tag of item.tags) acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {}));
  console.log('sample:', raw.slice(0, 3).map((item) => ({
    title: item.title,
    stars: item.metrics.stars,
    delta: item.metrics.starsDelta7d,
    tags: item.tags,
    language: item.extra?.language,
  })));
  const today = new Date();
  const date = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const snapshot = await store.getSnapshot(date);
  console.log('snapshot:', date, snapshot ? Object.keys(snapshot.repos).length : null);
} finally {
  await rm(dir, { recursive: true, force: true });
}
