import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';

const SETTINGS_FILE = 'settings.json';

export const DEFAULT_SETTINGS = Object.freeze({
  version: 1,
  enabled: true,
  refreshIntervalMinutes: 15,
  summaryTopN: 10,
  itemsPerPage: 20,
  proxy: '',
  proxyMode: 'international',
  model: { provider: '', model: '', maxTokens: 220, temperature: 0.2 },
  sources: {
    'gov-cn': true,
    dshopen: true,
    github: true,
    hn: true,
    arxiv: true,
    huggingface: true,
    reddit: true,
    producthunt: false,
    whoishuhu: false,
    pbc: true,
    nfra: true,
    csrc: true,
    ndrc: true,
    miit: true,
    most: true,
    'news-search': true,
    rss: true,
  },
  topics: {},
  redditSubs: [],
  newsQueries: [],
  customFeeds: [],
});

const SETTING_KEYS = new Set([
  'enabled',
  'refreshIntervalMinutes',
  'summaryTopN',
  'itemsPerPage',
  'proxy',
  'proxyMode',
  'model',
  'sources',
  'topics',
  'redditSubs',
  'newsQueries',
  'customFeeds',
]);

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function clampInt(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, Math.round(number)));
}

function normaliseSources(value) {
  if (!isRecord(value)) return {};
  const out = {};
  for (const [key, enabled] of Object.entries(value)) {
    if (typeof enabled === 'boolean' && key.length <= 64) out[key] = enabled;
  }
  return out;
}

function normaliseModel(value, base) {
  const model = isRecord(value) ? value : {};
  return {
    provider: typeof model.provider === 'string' ? model.provider.slice(0, 120) : base.provider,
    model: typeof model.model === 'string' ? model.model.slice(0, 200) : base.model,
    maxTokens: clampInt(model.maxTokens, 64, 4096, base.maxTokens),
    temperature: (() => {
      const number = Number(model.temperature);
      if (!Number.isFinite(number)) return base.temperature;
      return Math.max(0, Math.min(2, number));
    })(),
  };
}

function normaliseStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 100);
}

/** Merge a partial settings patch into a complete settings object. */
export function mergeSettings(base, patch) {
  const input = isRecord(patch) ? patch : {};
  const next = clone(base);

  if (typeof input.enabled === 'boolean') next.enabled = input.enabled;
  next.refreshIntervalMinutes = clampInt(input.refreshIntervalMinutes, 1, 1440, next.refreshIntervalMinutes);
  next.summaryTopN = clampInt(input.summaryTopN, 0, 50, next.summaryTopN);
  next.itemsPerPage = clampInt(input.itemsPerPage, 10, 100, next.itemsPerPage);
  if (typeof input.proxy === 'string') next.proxy = input.proxy.slice(0, 500);
  if (input.proxyMode === 'international' || input.proxyMode === 'all') next.proxyMode = input.proxyMode;
  if (isRecord(input.model)) next.model = normaliseModel(input.model, next.model);
  if (isRecord(input.sources)) next.sources = { ...next.sources, ...normaliseSources(input.sources) };
  if (isRecord(input.topics)) next.topics = clone(input.topics);
  if (Array.isArray(input.redditSubs)) next.redditSubs = normaliseStringArray(input.redditSubs);
  if (Array.isArray(input.newsQueries)) next.newsQueries = normaliseStringArray(input.newsQueries);
  if (Array.isArray(input.customFeeds)) {
    next.customFeeds = input.customFeeds
      .filter((feed) => isRecord(feed) && typeof feed.url === 'string' && typeof feed.board === 'string')
      .map((feed) => ({
        url: feed.url.slice(0, 1000),
        board: feed.board.slice(0, 40),
        name: typeof feed.name === 'string' ? feed.name.slice(0, 120) : '',
      }))
      .slice(0, 50);
  }

  return next;
}

function sanitisePatch(patch) {
  if (!isRecord(patch)) return {};
  const out = {};
  for (const key of Object.keys(patch)) {
    if (SETTING_KEYS.has(key)) out[key] = patch[key];
  }
  return out;
}

/** Hide fields that should never reach the client. */
export function sanitizeSettings(settings) {
  return clone(settings);
}

async function writeJsonAtomic(path, value) {
  const temp = `${path}.tmp-${process.pid}-${Date.now()}`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  await rename(temp, path);
}

export async function loadSettings(dataDir, logger) {
  const path = join(dataDir, SETTINGS_FILE);
  let parsed;
  try {
    parsed = JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    if (error?.code === 'ENOENT') {
      const defaults = clone(DEFAULT_SETTINGS);
      await writeJsonAtomic(path, defaults);
      return defaults;
    }
    logger?.warn?.('AI Intel: settings.json is invalid; restoring defaults', error?.message ?? error);
    try {
      await rename(path, `${path}.corrupt-${Date.now()}`);
    } catch {
      // Ignore: the original write already failed.
    }
    const defaults = clone(DEFAULT_SETTINGS);
    await writeJsonAtomic(path, defaults);
    return defaults;
  }

  const merged = mergeSettings(clone(DEFAULT_SETTINGS), parsed);
  if (JSON.stringify(merged) !== JSON.stringify(parsed)) {
    await writeJsonAtomic(path, merged);
  }
  return merged;
}

export async function saveSettings(dataDir, settings) {
  await writeJsonAtomic(join(dataDir, SETTINGS_FILE), settings);
}

export async function applySettingsPatch(dataDir, current, patch) {
  const next = mergeSettings(current, sanitisePatch(patch));
  await saveSettings(dataDir, next);
  return next;
}

export async function removeSettings(dataDir) {
  await rm(join(dataDir, SETTINGS_FILE), { force: true });
}
