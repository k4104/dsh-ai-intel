import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createCollectors } from '../src/collectors/index.js';
import { Scheduler } from '../src/scheduler.js';
import { DEFAULT_SETTINGS } from '../src/settings.js';
import { Store } from '../src/store.js';

const dir = await mkdtemp(join(tmpdir(), 'ai-intel-scheduler-'));
const logger = {
  info: (...args) => console.log('[info]', ...args),
  warn: (...args) => console.warn('[warn]', ...args),
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

try {
  const store = await Store.open({ dir, logger });
  const settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const scheduler = new Scheduler({ store, settings, collectors: createCollectors(), logger });
  const run = scheduler.run('smoke');
  console.log('started', run);
  for (let i = 0; i < 120 && scheduler.status().running; i += 1) await sleep(250);
  const status = scheduler.status();
  console.log('status', JSON.stringify(status, null, 2));
  console.log('counts', store.counts());
  console.log('policy', store.query({ board: 'policy', sort: 'latest', limit: 2 }).items.map((x) => x.title));
  console.log('dsh', store.query({ board: 'dsh', sort: 'weekly', limit: 2 }).items.map((x) => `${x.title} +${x.metrics?.starsDelta7d ?? 0}`));
  scheduler.stop();
} finally {
  await rm(dir, { recursive: true, force: true });
}
