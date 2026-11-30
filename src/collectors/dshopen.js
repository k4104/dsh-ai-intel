import { fetchJson } from './http.js';

const INDEX_URL = 'https://dshopen.org/index.json';

function pickText(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') return value.zh || value.en || '';
  return '';
}

function pluginUrl(plugin) {
  const repository = plugin?.repository?.url;
  if (typeof repository === 'string' && /^https?:\/\//.test(repository)) return repository;
  if (typeof plugin?.homepage === 'string' && /^https?:\/\//.test(plugin.homepage)) return plugin.homepage;
  return `https://dshopen.org/zh/plugins/${encodeURIComponent(plugin?.name || '')}/`;
}

export class DshOpenCollector {
  id = 'dshopen';
  name = 'DSH 插件市场';
  board = 'dsh';
  minIntervalMs = 60 * 60 * 1000;
  defaultEnabled = true;

  async collect({ signal }) {
    const index = await fetchJson(INDEX_URL, { signal, timeoutMs: 30_000 });
    const plugins = Array.isArray(index?.plugins) ? index.plugins : [];
    const items = [];

    for (const plugin of plugins) {
      const name = typeof plugin?.name === 'string' ? plugin.name : '';
      const title = pickText(plugin?.title) || name;
      if (!name || !title) continue;

      const sortKeys = plugin?.metadata?.sortKeys || {};
      const stars = Number(sortKeys['github-stars']);
      const starsDelta7d = Number(sortKeys['stars-week']);
      const metrics = {};
      if (Number.isFinite(stars)) metrics.stars = stars;
      if (Number.isFinite(starsDelta7d)) metrics.starsDelta7d = starsDelta7d;

      const description = pickText(plugin?.description);
      const category = typeof plugin?.metadata?.category === 'string'
        ? plugin.metadata.category
        : '';
      const version = plugin?.versions?.[0]?.version;
      const publishTimestamp = plugin?.versions?.[0]?.publishTimestamp;

      items.push({
        title,
        url: pluginUrl(plugin),
        publishedAt: Number.isFinite(Number(publishTimestamp)) ? Number(publishTimestamp) : undefined,
        description,
        sourceId: this.id,
        sourceName: this.name,
        sourceKind: 'index',
        sourceHomepage: 'https://dshopen.org/',
        externalId: name,
        subBoard: 'dsh-plugins',
        lang: /[㐀-鿿]/u.test(description || title) ? 'zh' : 'en',
        tags: ['DSH 插件', ...(category ? [category] : [])],
        metrics,
        extra: {
          name,
          ...(version ? { version } : {}),
          ...(category ? { category } : {}),
        },
      });
    }

    return items;
  }
}
