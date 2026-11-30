import { fetchJson } from './http.js';

const POLICY_URL = 'https://www.gov.cn/zhengce/zuixin/ZUIXINZHENGCE.json';

export class GovCnCollector {
  id = 'gov-cn';
  name = '中国政府网';
  board = 'policy';
  minIntervalMs = 15 * 60 * 1000;
  defaultEnabled = true;

  async collect({ signal }) {
    const rows = await fetchJson(POLICY_URL, { signal });
    if (!Array.isArray(rows)) throw new Error('gov-cn: unexpected payload');

    const items = [];
    for (const row of rows) {
      const title = typeof row?.TITLE === 'string' ? row.TITLE.trim() : '';
      const url = typeof row?.URL === 'string' ? row.URL.trim() : '';
      if (!title || !url) continue;
      items.push({
        title,
        url,
        publishedAt: row.DOCRELPUBTIME,
        description: row.SUB_TITLE || '',
        sourceId: this.id,
        sourceName: this.name,
        sourceKind: 'api',
        sourceHomepage: 'https://www.gov.cn/zhengce/zuixin/',
        lang: 'zh',
        tags: [],
      });
    }
    return items;
  }
}
