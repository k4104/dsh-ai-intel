const API = 'https://api.github.com';
const TOKEN_REF = 'DSH_AI_INTEL_GITHUB_TOKEN';

const DOMAINS = [
  {
    id: 'github-modeling',
    tag: 'AI 建模',
    board: 'ai-modeling',
    topics: ['text-to-3d', 'image-to-3d', '3d-generation', 'cad', 'solidworks', 'blender', 'gaussian-splatting'],
    queries: ['topic:text-to-3d', 'topic:cad'],
  },
  {
    id: 'github-pcb',
    tag: 'AI PCB',
    board: 'ai-pcb',
    topics: ['pcb', 'kicad', 'eda', 'altium', 'hardware-design', 'open-hardware'],
    queries: ['topic:pcb', 'topic:kicad'],
  },
  {
    id: 'github-coding',
    tag: 'AI 编程',
    board: 'ai-coding',
    topics: ['embedded', 'rtos', 'qt', 'edge-ai', 'firmware', 'zephyr'],
    queries: ['topic:rtos', 'topic:qt'],
  },
];

const BOARD_BY_TAG = Object.fromEntries(DOMAINS.map((domain) => [domain.tag, domain.board]));

function localDate(value) {
  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

function withinDays(value, days, now) {
  const time = Date.parse(value || '');
  return Number.isFinite(time) && time >= now - days * 86_400_000;
}

function domainTagsForRepo(repo) {
  const topics = new Set((Array.isArray(repo?.topics) ? repo.topics : []).map((topic) => String(topic).toLowerCase()));
  const tags = [];
  for (const domain of DOMAINS) {
    if (domain.topics.some((topic) => topics.has(topic))) tags.push(domain.tag);
  }
  return tags;
}

async function resolveToken(credentials) {
  const envToken = process.env[TOKEN_REF] || process.env.GITHUB_TOKEN;
  if (typeof envToken === 'string' && envToken.trim()) return envToken.trim();
  try {
    const resolved = await credentials?.resolve?.(TOKEN_REF);
    const value = typeof resolved === 'string' ? resolved : resolved?.value;
    if (typeof value === 'string' && value.trim()) return value.trim();
  } catch {
    // No configured token: continue unauthenticated.
  }
  return '';
}

export class GithubCollector {
  id = 'github';
  name = 'GitHub';
  board = 'trending';
  minIntervalMs = 15 * 60 * 1000;
  defaultEnabled = true;

  #timestamps = [];
  #limit = 9;

  async collect({ signal, credentials, store, logger }) {
    if (!store?.getSnapshot || !store?.putSnapshot) {
      throw new Error('github: snapshot store is unavailable');
    }

    const token = await resolveToken(credentials);
    this.#limit = token ? 25 : 9;
    const now = Date.now();
    const today = localDate(now);
    const date7 = localDate(now - 7 * 86_400_000);

    const todaySnapshot = await store.getSnapshot(today);
    const snapshot7 = await store.getSnapshot(date7);
    const dailyNeeded = !todaySnapshot;
    const fullPages = dailyNeeded ? (token ? 10 : 2) : 1;

    const fullRepos = [];
    for (let page = 1; page <= fullPages; page += 1) {
      const result = await this.#search({
        q: 'stars:>1000',
        sort: 'stars',
        order: 'desc',
        per_page: '100',
        page: String(page),
      }, { signal, token });
      const items = Array.isArray(result?.items) ? result.items : [];
      fullRepos.push(...items);
      if (items.length < 100) break;
    }

    const domainRepos = new Map();
    for (const domain of DOMAINS) {
      const repos = [];
      for (const query of domain.queries) {
        const result = await this.#search({
          q: query,
          sort: 'stars',
          order: 'desc',
          per_page: '100',
          page: '1',
        }, { signal, token });
        repos.push(...(Array.isArray(result?.items) ? result.items : []));
      }
      domainRepos.set(domain.id, repos);
    }

    if (dailyNeeded) {
      const snapshot = {};
      for (const repo of [...fullRepos, ...domainRepos.values()].flat()) {
        if (repo?.full_name && Number.isFinite(Number(repo.stargazers_count))) {
          snapshot[repo.full_name] = Number(repo.stargazers_count);
        }
      }
      try {
        await store.putSnapshot(today, snapshot);
      } catch (error) {
        logger?.warn?.('AI Intel: unable to write GitHub snapshot', error?.message ?? error);
      }
    }

    const repoMap = new Map();
    const addRepo = (repo, tags = []) => {
      if (!repo?.full_name || !Number.isFinite(Number(repo.stargazers_count))) return;
      let entry = repoMap.get(repo.full_name);
      if (!entry) {
        entry = { repo, domains: new Set() };
        repoMap.set(repo.full_name, entry);
      }
      for (const tag of tags) entry.domains.add(tag);
    };

    for (const repo of fullRepos) addRepo(repo, domainTagsForRepo(repo));
    for (const domain of DOMAINS) {
      for (const repo of domainRepos.get(domain.id) || []) addRepo(repo, [domain.tag]);
    }

    // Before a seven-day snapshot exists, show recently created repos as a
    // clearly-labelled weekly fallback. Their stars were all gained recently.
    if (!snapshot7) {
      const result = await this.#search({
        q: `created:>${date7}`,
        sort: 'stars',
        order: 'desc',
        per_page: '30',
        page: '1',
      }, { signal, token });
      for (const repo of Array.isArray(result?.items) ? result.items : []) {
        addRepo(repo, ['新仓库', ...domainTagsForRepo(repo)]);
      }
    }

    const items = [];
    for (const { repo, domains } of repoMap.values()) {
      const stars = Number(repo.stargazers_count);
      const previous = Number(snapshot7?.repos?.[repo.full_name]);
      let starsDelta7d;
      if (Number.isFinite(previous)) {
        starsDelta7d = Math.max(0, stars - previous);
      } else if (withinDays(repo.created_at, 7, now)) {
        starsDelta7d = stars;
      }

      items.push({
        board: this.board,
        title: repo.full_name,
        url: repo.html_url,
        publishedAt: repo.pushed_at || repo.updated_at || repo.created_at,
        description: repo.description
          || (Array.isArray(repo.topics) && repo.topics.length > 0 ? `Topics: ${repo.topics.slice(0, 6).join(' · ')}` : ''),
        sourceId: this.id,
        sourceName: this.name,
        sourceKind: 'api',
        sourceHomepage: 'https://github.com/',
        externalId: repo.full_name,
        subBoard: 'github',
        author: repo.owner?.login,
        lang: 'en',
        tags: ['GitHub', ...domains],
        boards: [...new Set([...domains].map((tag) => BOARD_BY_TAG[tag]).filter(Boolean))],
        metrics: {
          stars,
          ...(Number.isFinite(starsDelta7d) ? { starsDelta7d } : {}),
          ...(Number.isFinite(Number(repo.forks_count)) ? { forks: Number(repo.forks_count) } : {}),
        },
        extra: {
          fullName: repo.full_name,
          ...(repo.language ? { language: repo.language } : {}),
          ...(Array.isArray(repo.topics) && repo.topics.length > 0 ? { topics: repo.topics.slice(0, 8) } : {}),
          createdAt: repo.created_at,
          pushedAt: repo.pushed_at,
        },
      });
    }

    return items;
  }

  async #waitForSearchSlot(signal) {
    const windowMs = 60_000;
    while (true) {
      const now = Date.now();
      this.#timestamps = this.#timestamps.filter((time) => now - time < windowMs);
      if (this.#timestamps.length < this.#limit) {
        this.#timestamps.push(now);
        return;
      }
      await sleep(windowMs - (now - this.#timestamps[0]) + 250, signal);
    }
  }

  async #search(params, { signal, token }) {
    await this.#waitForSearchSlot(signal);
    const query = new URLSearchParams(params);
    const response = await fetch(`${API}/search/repositories?${query}`, {
      signal,
      redirect: 'follow',
      headers: {
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
        'user-agent': 'dsh-ai-intel/0.1',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    });

    if (response.status === 403 || response.status === 429) {
      const reset = Number(response.headers.get('x-ratelimit-reset'));
      const error = new Error('github: rate limited');
      error.code = 'rate-limited';
      error.resetAt = Number.isFinite(reset) ? new Date(reset * 1000).toISOString() : null;
      throw error;
    }
    if (!response.ok) {
      const error = new Error(`github: HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return response.json();
  }
}
