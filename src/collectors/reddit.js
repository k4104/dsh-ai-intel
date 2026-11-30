import { fetchJson } from './http.js';

const DEFAULT_SUBS = ['MachineLearning', 'LocalLLaMA', 'embedded'];
const USER_AGENT = 'dsh-ai-intel/0.1 (read-only news dashboard)';

export class RedditCollector {
  id = 'reddit';
  name = 'Reddit';
  board = 'trending';
  minIntervalMs = 15 * 60 * 1000;
  defaultEnabled = true;

  async collect({ settings, signal, logger }) {
    const configured = Array.isArray(settings?.redditSubs)
      ? settings.redditSubs.filter((sub) => /^[A-Za-z0-9_]{1,64}$/.test(sub))
      : [];
    const subs = configured.length > 0 ? configured.slice(0, 5) : DEFAULT_SUBS;
    const items = [];
    const errors = [];

    for (const sub of subs) {
      try {
        const data = await fetchJson(`https://www.reddit.com/r/${sub}/hot.json?limit=25`, {
          signal,
          timeoutMs: 15_000,
          headers: { 'user-agent': USER_AGENT },
        });
        const children = Array.isArray(data?.data?.children) ? data.data.children : [];
        for (const child of children) {
          const post = child?.data;
          if (!post || post.stickied || post.over_18) continue;
          const title = typeof post.title === 'string' ? post.title.trim() : '';
          if (!title) continue;
          items.push({
            board: this.board,
            title,
            url: `https://www.reddit.com${post.permalink || ''}`,
            publishedAt: Number.isFinite(Number(post.created_utc))
              ? Number(post.created_utc) * 1000
              : undefined,
            description: post.selftext || '',
            sourceId: this.id,
            sourceName: this.name,
            sourceKind: 'api',
            sourceHomepage: `https://www.reddit.com/r/${sub}/`,
            externalId: post.name || `t3_${post.id}`,
            subBoard: 'reddit',
            author: post.author,
            lang: 'en',
            tags: ['Reddit', `r/${sub}`],
            metrics: {
              ...(Number.isFinite(Number(post.score)) ? { upvotes: Number(post.score) } : {}),
              ...(Number.isFinite(Number(post.num_comments)) ? { comments: Number(post.num_comments) } : {}),
            },
            extra: { subreddit: sub, permalink: post.permalink },
          });
        }
      } catch (error) {
        errors.push(error);
        logger?.warn?.(`AI Intel: Reddit r/${sub} failed`, error?.message ?? error);
      }
    }

    if (items.length === 0 && errors.length > 0) throw errors[0];
    return items;
  }
}
