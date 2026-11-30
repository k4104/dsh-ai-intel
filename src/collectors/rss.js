import { XMLParser } from 'fast-xml-parser';
import { fetchText } from './http.js';

const FEEDS = [
  {
    id: 'cnx-software',
    name: 'CNX Software',
    url: 'https://www.cnx-software.com/feed/',
    board: 'ai-coding',
    tags: ['RSS', '嵌入式', 'AI 编程'],
  },
  {
    id: 'hackaday',
    name: 'Hackaday',
    url: 'https://hackaday.com/feed/',
    board: 'ai-pcb',
    tags: ['RSS', '硬件', 'AI PCB'],
  },
  {
    id: 'qt-blog',
    name: 'Qt Blog',
    url: 'https://www.qt.io/blog/rss.xml',
    board: 'ai-coding',
    tags: ['RSS', 'Qt', 'AI 编程'],
  },
];

function textOf(value) {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (value && typeof value === 'object') return value['#text'] || value.__text || '';
  return '';
}

function linkOf(entry) {
  const link = entry?.link;
  if (typeof link === 'string') return link;
  if (Array.isArray(link)) {
    const alternate = link.find((item) => item?.['@_rel'] === 'alternate' && item?.['@_href']);
    const first = alternate || link.find((item) => item?.['@_href']);
    return first?.['@_href'] || '';
  }
  if (link && typeof link === 'object') return link['@_href'] || textOf(link);
  return '';
}

function parseFeed(xml) {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const doc = parser.parse(xml);
  const channel = doc?.rss?.channel;
  const raw = channel?.item ?? doc?.feed?.entry ?? [];
  return Array.isArray(raw) ? raw : [raw];
}

export class RssCollector {
  id = 'rss';
  name = 'RSS';
  board = 'ai-coding';
  minIntervalMs = 30 * 60 * 1000;
  defaultEnabled = true;

  async collect({ signal, logger }) {
    const results = await Promise.allSettled(FEEDS.map(async (feed) => {
      const xml = await fetchText(feed.url, {
        signal,
        timeoutMs: 20_000,
      });
      const entries = xml ? parseFeed(xml) : [];
      if (entries.length === 0) throw new Error(`empty feed: ${feed.id}`);
      return { feed, entries };
    }));

    const items = [];
    const errors = [];
    for (const result of results) {
      if (result.status === 'rejected') {
        errors.push(result.reason);
        logger?.warn?.('AI Intel: RSS feed failed', result.reason?.message ?? result.reason);
        continue;
      }
      const { feed, entries } = result.value;
      for (const entry of entries.slice(0, 20)) {
        const title = textOf(entry?.title).trim();
        const url = linkOf(entry);
        if (!title || !url) continue;
        const description = textOf(entry?.description ?? entry?.summary ?? entry?.content ?? entry?.['content:encoded']);
        const publishedAt = entry?.pubDate ?? entry?.published ?? entry?.updated;
        const externalId = textOf(entry?.guid ?? entry?.id) || url;
        items.push({
          board: feed.board,
          title,
          url,
          publishedAt,
          description,
          sourceId: this.id,
          sourceName: feed.name,
          sourceKind: 'rss',
          sourceHomepage: feed.url,
          externalId,
          lang: 'en',
          tags: feed.tags,
        });
      }
    }

    if (items.length === 0 && errors.length > 0) throw errors[0];
    return items;
  }
}
