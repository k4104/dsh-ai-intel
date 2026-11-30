function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function publishedTime(item) {
  const value = Date.parse(item.publishedAt || item.fetchedAt || '');
  return Number.isFinite(value) ? value : Date.now();
}

/**
 * Score an item for the "hot" ordering. Deliberately uses only public,
 * comparable signals; it is not a copy of any platform's algorithm.
 */
export function scoreItem(item, now = Date.now()) {
  const ageHours = Math.max(0, (now - publishedTime(item)) / 3_600_000);
  const freshness = Math.exp(-ageHours / 36);

  let metric = 0;
  if (item.subBoard === 'dsh-plugins') {
    metric = Math.max(0, Number(item.metrics?.starsDelta7d) || 0);
  }
  const engagement = clamp01(Math.log10(1 + metric) / 4);
  const relevance = (typeof item.board === 'string' && item.board.startsWith('ai-'))
    || (item.tags || []).some((tag) => ['AI', '金融', '民生', 'DSH 插件', 'AI 建模', 'AI PCB', 'AI 编程'].includes(tag))
    ? 1
    : 0.6;

  item.score = 0.45 * freshness + 0.35 * engagement + 0.20 * relevance;
  return item;
}

export function scoreItems(items, now = Date.now()) {
  for (const item of items) scoreItem(item, now);
  return items;
}
