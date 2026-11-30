function earlierIso(a, b) {
  const aTime = Date.parse(a);
  const bTime = Date.parse(b);
  if (!Number.isFinite(aTime)) return b;
  if (!Number.isFinite(bTime)) return a;
  return aTime <= bTime ? a : b;
}

function mergeSources(existing, item) {
  const also = Array.isArray(existing.alsoFrom) ? existing.alsoFrom.slice() : [];
  if (item.source?.id && item.source.id !== existing.source?.id
    && !also.some((source) => source.id === item.source.id)) {
    also.push(item.source);
  }
  return also.slice(0, 5);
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

/** Exact-ID dedupe with source/tag/metric merging. */
export function dedupe(items) {
  const map = new Map();
  for (const item of items) {
    if (!item || !item.id) continue;
    const existing = map.get(item.id);
    if (!existing) {
      map.set(item.id, item);
      continue;
    }

    existing.tags = [...new Set([...(existing.tags || []), ...(item.tags || [])])].slice(0, 12);
    if (Array.isArray(item.boards) || Array.isArray(existing.boards)) {
      existing.boards = [...new Set([
        existing.board,
        ...(existing.boards || []),
        ...(item.boards || [item.board]),
      ])].filter(Boolean);
    }
    existing.alsoFrom = mergeSources(existing, item);
    existing.publishedAt = earlierIso(existing.publishedAt, item.publishedAt);
    existing.metrics = mergeMetrics(existing.metrics, item.metrics);
    if ((item.description || '').length > (existing.description || '').length) {
      existing.description = item.description;
      existing.rawHash = item.rawHash;
    }
    if (!existing.lang && item.lang) existing.lang = item.lang;
  }
  return [...map.values()];
}
