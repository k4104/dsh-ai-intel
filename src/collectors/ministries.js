import { parse } from 'node-html-parser';
import { fetchText } from './http.js';

const SITES = [
  { id: 'pbc', name: '中国人民银行', url: 'https://www.pbc.gov.cn/' },
  { id: 'csrc', name: '中国证监会', url: 'https://www.csrc.gov.cn/' },
  { id: 'ndrc', name: '国家发展改革委', url: 'https://www.ndrc.gov.cn/' },
  { id: 'miit', name: '工业和信息化部', url: 'https://www.miit.gov.cn/' },
];

const POLICY_WORDS = /政策|通知|公告|办法|意见|规定|规划|方案|决定|批复|指引/;
const DATE_TEXT = /(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})/;
const DATE_PATH = /(20\d{2})(\d{2})(\d{2})/;

function parseDate(text, href) {
  const textMatch = String(text || '').match(DATE_TEXT);
  if (textMatch) {
    const [, year, month, day] = textMatch;
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }
  const pathMatch = String(href || '').match(DATE_PATH);
  if (pathMatch) {
    const [, year, month, day] = pathMatch;
    return `${year}-${month}-${day}`;
  }
  return undefined;
}

export class MinistryCollector {
  constructor(site) {
    this.site = site;
    this.id = site.id;
    this.name = site.name;
    this.board = 'policy';
    this.minIntervalMs = 60 * 60 * 1000;
    this.defaultEnabled = true;
  }

  async collect({ signal }) {
    const html = await fetchText(this.site.url, { signal, timeoutMs: 20_000 });
    const root = parse(html);
    const seen = new Set();
    const items = [];

    for (const anchor of root.querySelectorAll('a')) {
      const title = anchor.text.replace(/\s+/g, ' ').trim();
      const rawHref = anchor.getAttribute('href');
      if (!title || title.length < 8 || title.length > 120 || !rawHref) continue;
      if (!/^https?:\/\//.test(rawHref) && !rawHref.startsWith('/')) continue;
      if (/^(javascript:|mailto:|#)/i.test(rawHref)) continue;
      if (!DATE_TEXT.test(title) && !POLICY_WORDS.test(title) && !DATE_PATH.test(rawHref)) continue;

      let url;
      try {
        url = new URL(rawHref, this.site.url).toString();
      } catch {
        continue;
      }
      if (seen.has(url)) continue;
      seen.add(url);
      const publishedAt = parseDate(title, rawHref);

      items.push({
        board: this.board,
        title,
        url,
        publishedAt,
        sourceId: this.id,
        sourceName: this.name,
        sourceKind: 'html',
        sourceHomepage: this.site.url,
        externalId: url,
        lang: 'zh',
        tags: ['部委', '政策'],
      });
      if (items.length >= 20) break;
    }

    if (items.length === 0) throw new Error(`${this.id}: no policy links found`);
    return items;
  }
}

export function createMinistryCollectors() {
  return SITES.map((site) => new MinistryCollector(site));
}
