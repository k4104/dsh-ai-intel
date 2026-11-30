import { XMLParser } from 'fast-xml-parser';
import { fetchText } from './http.js';

const QUERIES = [
  {
    board: 'ai-modeling',
    tag: 'AI 建模',
    query: 'all:"text-to-3d" OR all:"3D generation"',
  },
  {
    board: 'ai-pcb',
    tag: 'AI PCB',
    query: 'all:PCB OR all:"printed circuit board"',
  },
  {
    board: 'ai-coding',
    tag: 'AI 编程',
    query: 'all:"code generation" OR all:"LLM code"',
  },
];

const BASE = 'https://export.arxiv.org/api/query';

function textOf(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') return value['#text'] || '';
  return '';
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      cleanup();
      const error = new Error('aborted');
      error.name = 'AbortError';
      reject(error);
    };
    const cleanup = () => signal?.removeEventListener('abort', onAbort);
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function firstAuthor(entry) {
  const author = entry?.author;
  if (Array.isArray(author)) return textOf(author[0]?.name);
  return textOf(author?.name) || textOf(author);
}

function categoriesOf(entry) {
  const category = entry?.category;
  const list = Array.isArray(category) ? category : category ? [category] : [];
  return list.map((item) => item?.['@_term']).filter(Boolean).slice(0, 6);
}

function parseAtom(xml) {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const doc = parser.parse(xml);
  const entries = doc?.feed?.entry;
  return Array.isArray(entries) ? entries : entries ? [entries] : [];
}

async function fetchQuery(query, signal) {
  const params = new URLSearchParams({
    search_query: query,
    start: '0',
    max_results: '10',
    sortBy: 'submittedDate',
    sortOrder: 'descending',
  });
  return fetchText(`${BASE}?${params}`, { signal, timeoutMs: 15_000 });
}

export class ArxivCollector {
  id = 'arxiv';
  name = 'arXiv';
  board = 'ai-modeling';
  minIntervalMs = 60 * 60 * 1000;
  defaultEnabled = true;

  async collect({ signal, logger }) {
    const items = [];
    const errors = [];

    for (let index = 0; index < QUERIES.length; index += 1) {
      const spec = QUERIES[index];
      if (index > 0) await sleep(4_000, signal);
      let xml;
      try {
        xml = await fetchQuery(spec.query, signal);
      } catch (error) {
        if (error?.status === 429) {
          await sleep(8_000, signal);
          try {
            xml = await fetchQuery(spec.query, signal);
          } catch (retryError) {
            errors.push(retryError);
            logger?.warn?.('AI Intel: arXiv query failed', retryError?.message ?? retryError);
            break;
          }
        } else {
          errors.push(error);
          logger?.warn?.('AI Intel: arXiv query failed', error?.message ?? error);
          break;
        }
      }

      for (const entry of parseAtom(xml)) {
        const title = textOf(entry?.title).replace(/\s+/g, ' ').trim();
        const url = textOf(entry?.id).trim();
        if (!title || !url) continue;
        const arxivId = (url.split('/abs/').pop() || '').replace(/v\d+$/, '');
        items.push({
          board: spec.board,
          title,
          url: arxivId ? `https://arxiv.org/abs/${arxivId}` : url.replace(/^http:/, 'https:'),
          publishedAt: entry?.published,
          description: textOf(entry?.summary),
          sourceId: this.id,
          sourceName: this.name,
          sourceKind: 'api',
          sourceHomepage: 'https://arxiv.org/',
          externalId: arxivId || url,
          author: firstAuthor(entry),
          lang: 'en',
          tags: ['arXiv', '论文', spec.tag],
          extra: {
            arxivId,
            categories: categoriesOf(entry),
          },
        });
      }
    }

    if (items.length === 0 && errors.length > 0) throw errors[0];
    return items;
  }
}
