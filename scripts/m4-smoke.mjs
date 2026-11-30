import { HnCollector } from '../src/collectors/hn.js';
import { RedditCollector } from '../src/collectors/reddit.js';
import { RssCollector } from '../src/collectors/rss.js';
import { ArxivCollector } from '../src/collectors/arxiv.js';
import { createMinistryCollectors } from '../src/collectors/ministries.js';
import { normalizeRaw } from '../src/normalize.js';

const logger = {
  info: (...args) => console.log('[info]', ...args),
  warn: (...args) => console.warn('[warn]', ...args),
};
const settings = { redditSubs: [] };

const collectors = [
  new HnCollector(),
  new RedditCollector(),
  new RssCollector(),
  new ArxivCollector(),
  ...createMinistryCollectors(),
];

for (const collector of collectors) {
  const started = Date.now();
  try {
    const raw = await collector.collect({
      settings,
      signal: AbortSignal.timeout(75_000),
      logger,
    });
    const normalized = raw.map((item) => normalizeRaw(item)).filter(Boolean);
    console.log(`${collector.id}: raw=${raw.length} normalized=${normalized.length} ${Date.now() - started}ms`, normalized.slice(0, 2).map((x) => `${x.board}:${x.title}`));
  } catch (error) {
    console.log(`${collector.id}: FAILED ${error?.code || ''} ${error?.message || error} (${Date.now() - started}ms)`);
  }
}
