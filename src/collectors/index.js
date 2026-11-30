import { GovCnCollector } from './gov-cn.js';
import { DshOpenCollector } from './dshopen.js';
import { GithubCollector } from './github.js';
import { HnCollector } from './hn.js';
import { RedditCollector } from './reddit.js';
import { RssCollector } from './rss.js';
import { ArxivCollector } from './arxiv.js';
import { createMinistryCollectors } from './ministries.js';

export function createCollectors() {
  return [
    new GovCnCollector(),
    new DshOpenCollector(),
    new GithubCollector(),
    new HnCollector(),
    new RedditCollector(),
    new RssCollector(),
    new ArxivCollector(),
    ...createMinistryCollectors(),
  ];
}
