import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeRaw } from '../src/normalize.js';
import { DEFAULT_SETTINGS } from '../src/settings.js';
import { Store } from '../src/store.js';
import { Summarizer } from '../src/summarize.js';

const dir = await mkdtemp(join(tmpdir(), 'ai-intel-summary-'));
const logger = { info: () => {}, warn: (...args) => console.warn('[warn]', ...args) };
let calls = 0;
const llm = {
  listProviders: () => [{ id: 'mock', name: 'Mock' }],
  registration: () => ({
    adapter: {
      listModels: async () => [{ id: 'mock-model', name: 'Mock Model' }],
    },
  }),
  async *stream(options) {
    calls += 1;
    if (!options.system || !options.messages?.[0]?.content?.[0]?.text) throw new Error('missing prompt');
    yield { type: 'text-delta', index: 0, text: '这是一个测试摘要，' };
    yield { type: 'text-delta', index: 0, text: '用于验证摘要缓存与状态。' };
  },
};

try {
  const store = await Store.open({ dir, logger });
  const settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  settings.summaryTopN = 3;
  const item = normalizeRaw({
    board: 'policy',
    title: '测试政策',
    url: 'https://www.gov.cn/test',
    publishedAt: '2026-11-30',
    description: '测试政策摘要材料。',
    sourceId: 'gov-cn',
    sourceName: '中国政府网',
    sourceKind: 'api',
  });
  store.addItems([item]);
  await store.flush();

  const summarizer = new Summarizer({ llm, store, settings, dataDir: dir, logger });
  const record = await summarizer.summarizeNow(item.id);
  console.log('summary:', record.text, 'model:', record.model);
  const first = store.getItem(item.id);
  console.log('state after:', first.summaryState, first.summary);
  await summarizer.summarizeNow(item.id);
  console.log('calls after cache:', calls);

  const second = normalizeRaw({
    board: 'policy',
    title: '第二篇政策',
    url: 'https://www.gov.cn/test-2',
    publishedAt: '2026-11-29',
    description: '第二篇材料。',
    sourceId: 'gov-cn',
    sourceName: '中国政府网',
    sourceKind: 'api',
  });
  store.addItems([second]);
  summarizer.enqueueTop();
  for (let i = 0; i < 40 && store.getItem(second.id)?.summaryState !== 'ready'; i += 1) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  console.log('auto state:', store.getItem(second.id)?.summaryState, 'calls:', calls);
  console.log('summaries file entries:', store.summaries.size);
  summarizer.stop();
} finally {
  await rm(dir, { recursive: true, force: true });
}
