import { createHash } from 'node:crypto';

const BOARD_BY_SOURCE = {
  'gov-cn': 'policy',
  dshopen: 'dsh',
  github: 'trending',
};

const KNOWN_BOARDS = new Set([
  'ai-modeling', 'ai-pcb', 'ai-coding',
  'policy', 'trending', 'dsh',
]);

const POLICY_TAGS = {
  民生: [
    '就业', '社保', '医保', '医疗', '养老', '教育', '住房', '消费', '生育',
    '乡村振兴', '公共服务', '救助', '低保', '退役军人', '残疾人',
  ],
  金融: [
    '货币', '信贷', '贷款', '银行', '保险', '证券', '基金', '支付',
    '数字人民币', '金融监管', '资本市场', '风险处置', '融资', '外汇',
  ],
  AI: [
    '人工智能', '大模型', '算力', '智能体', '数据要素', '算法',
    '智能制造', '机器人', '数据集', '芯片',
  ],
};

const TRACKING_KEY = /^(utm_|ref$|source$|spm$|from$|share|fbclid$|gclid$)/i;

function cleanText(value, max = 1000) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, code) => {
      try { return String.fromCodePoint(Number(code)); } catch { return ''; }
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => {
      try { return String.fromCodePoint(parseInt(code, 16)); } catch { return ''; }
    })
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function canonicalUrl(raw) {
  const url = new URL(String(raw));
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('unsupported-url-protocol');
  }
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_KEY.test(key)) url.searchParams.delete(key);
  }
  url.host = url.host.toLowerCase();
  let value = url.toString();
  if (value.endsWith('/')) value = value.slice(0, -1);
  return value;
}

export function itemId(board, url) {
  return createHash('sha256')
    .update(`${board}\n${url}`)
    .digest('hex')
    .slice(0, 24);
}

export function contentHash(title, description) {
  return createHash('sha256')
    .update(`${title}\n${description}`)
    .digest('hex')
    .slice(0, 16);
}

export function toIsoDate(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'number') {
    const ms = value > 1e12 ? value : value * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
  }
  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const date = new Date(`${text}T00:00:00+08:00`);
    return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
  }
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

export function classifyPolicy(text) {
  const haystack = String(text || '');
  const tags = [];
  for (const [tag, words] of Object.entries(POLICY_TAGS)) {
    if (words.some((word) => haystack.includes(word))) tags.push(tag);
  }
  return tags.length > 0 ? tags : ['其他'];
}

function detectLang(text) {
  return /[㐀-鿿]/u.test(text) ? 'zh' : 'en';
}

function normaliseMetrics(metrics) {
  if (!metrics || typeof metrics !== 'object') return {};
  const out = {};
  for (const key of ['stars', 'starsDelta7d', 'forks', 'points', 'comments', 'upvotes', 'votes']) {
    const value = Number(metrics[key]);
    if (Number.isFinite(value)) out[key] = value;
  }
  return out;
}

/**
 * Turn a collector's loose RawItem into the stable IntelItem shape.
 * Returns null when the item cannot be represented safely.
 */
export function normalizeRaw(raw, { now = new Date().toISOString() } = {}) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanText(raw.title, 400);
  if (!title) return null;

  const board = raw.board || BOARD_BY_SOURCE[raw.sourceId];
  if (!board) return null;

  let url;
  try {
    url = canonicalUrl(raw.url);
  } catch {
    return null;
  }

  const sourceId = typeof raw.sourceId === 'string' && raw.sourceId ? raw.sourceId : 'unknown';
  const stableKey = typeof raw.externalId === 'string' && raw.externalId
    ? `${sourceId}:${raw.externalId}`
    : url;
  const sourceName = cleanText(raw.sourceName, 120) || sourceId;
  const description = cleanText(raw.description, 1000);
  const tags = Array.isArray(raw.tags) ? raw.tags.filter((tag) => typeof tag === 'string' && tag) : [];
  if (board === 'policy') {
    tags.push(...classifyPolicy(`${title} ${description}`));
  }
  const uniqueTags = [...new Set(tags)].slice(0, 12);
  const publishedAt = toIsoDate(raw.publishedAt, now);
  const metrics = normaliseMetrics(raw.metrics);
  const lang = raw.lang || detectLang(`${title} ${description}`);
  const extraBoards = Array.isArray(raw.boards)
    ? raw.boards.filter((value) => KNOWN_BOARDS.has(value) && value !== board)
    : [];
  const boards = extraBoards.length > 0
    ? [board, ...new Set(extraBoards)]
    : undefined;

  return {
    id: itemId(board, stableKey),
    board,
    ...(boards ? { boards } : {}),
    subBoard: raw.subBoard || null,
    title,
    url,
    source: {
      id: sourceId,
      name: sourceName,
      kind: raw.sourceKind || 'api',
      ...(typeof raw.sourceHomepage === 'string' ? { homepage: raw.sourceHomepage } : {}),
    },
    ...(typeof raw.author === 'string' && raw.author ? { author: cleanText(raw.author, 120) } : {}),
    publishedAt,
    fetchedAt: now,
    lang,
    description,
    summaryState: 'none',
    tags: uniqueTags,
    ...(Object.keys(metrics).length > 0 ? { metrics } : {}),
    ...(raw.extra && typeof raw.extra === 'object' ? { extra: raw.extra } : {}),
    rawHash: contentHash(title, description),
    score: 0,
    hidden: false,
  };
}
