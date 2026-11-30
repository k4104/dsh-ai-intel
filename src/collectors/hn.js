import { fetchJson } from './http.js';

const FRONT_PAGE = 'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30';

export class HnCollector {
  id = 'hn';
  name = 'Hacker News';
  board = 'trending';
  minIntervalMs = 15 * 60 * 1000;
  defaultEnabled = true;

  async collect({ signal }) {
    const data = await fetchJson(FRONT_PAGE, { signal });
    const hits = Array.isArray(data?.hits) ? data.hits : [];
    return hits
      .filter((hit) => hit && typeof hit.title === 'string' && hit.title.trim())
      .map((hit) => ({
        board: this.board,
        title: hit.title,
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        publishedAt: hit.created_at,
        description: hit.story_text || '',
        sourceId: this.id,
        sourceName: this.name,
        sourceKind: 'api',
        sourceHomepage: 'https://news.ycombinator.com/',
        externalId: hit.objectID,
        subBoard: 'hn',
        author: hit.author,
        lang: 'en',
        tags: ['HN', '社区'],
        metrics: {
          ...(Number.isFinite(Number(hit.points)) ? { points: Number(hit.points) } : {}),
          ...(Number.isFinite(Number(hit.num_comments)) ? { comments: Number(hit.num_comments) } : {}),
        },
        extra: {
          objectID: hit.objectID,
          ...(hit._tags ? { hnTags: hit._tags } : {}),
        },
      }));
  }
}
