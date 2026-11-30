import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeRaw } from '../src/normalize.js';
import { DEFAULT_SETTINGS, mergeSettings } from '../src/settings.js';
import { Store } from '../src/store.js';

const dir = await mkdtemp(join(tmpdir(), 'ai-intel-favorites-'));
const logger = { info: () => {}, warn: (...args) => console.warn('[warn]', ...args) };

function item(overrides) {
  return normalizeRaw({
    board: 'policy',
    title: '测试政策',
    url: 'https://www.gov.cn/test',
    publishedAt: '2026-11-30',
    description: '测试说明',
    sourceId: 'gov-cn',
    sourceName: '中国政府网',
    sourceKind: 'api',
    ...overrides,
  });
}

try {
  const store = await Store.open({ dir, logger });
  const favorite = item({
    title: '关注的政策',
    url: 'https://www.gov.cn/favorite',
    publishedAt: '2026-11-28',
    tags: ['民生'],
  });
  const related = item({
    title: '相关民生政策',
    url: 'https://www.gov.cn/related',
    publishedAt: '2026-11-29',
    tags: ['民生'],
  });
  const unrelated = item({
    title: '金融政策',
    url: 'https://www.gov.cn/unrelated',
    publishedAt: '2026-11-30',
    tags: ['金融'],
  });
  store.addItems([favorite, related, unrelated]);
  await store.flush();

  await store.toggleFavorite(favorite.id);
  const latest = store.query({ board: 'policy', sort: 'latest', limit: 10 });
  console.log('order:', latest.items.map((entry) => entry.title).join(' > '));
  console.log('flags:', latest.items.map((entry) => `${entry.favorite ? 'star' : '-'}/${entry.related ? 'related' : '-'}`).join(' '));
  console.log('count:', store.favoriteCount());
  console.log('first favorite:', latest.items[0]?.title === '关注的政策');

  await store.toggleFavorite(favorite.id);
  console.log('after unfollow count:', store.favoriteCount());

  const page = store.query({ board: 'all', limit: 1, offset: 1 });
  console.log('pagination total:', page.total, 'hasMore:', page.hasMore, 'items:', page.items.length);

  const merged = mergeSettings(DEFAULT_SETTINGS, { refreshIntervalMinutes: 5 });
  console.log('settings refresh:', merged.refreshIntervalMinutes, 'retention field:', 'retentionDays' in merged);
} finally {
  await rm(dir, { recursive: true, force: true });
}
