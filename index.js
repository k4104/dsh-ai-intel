import { mkdir } from 'node:fs/promises';
import { resolveDataDir } from './src/paths.js';
import { loadSettings } from './src/settings.js';
import { Store } from './src/store.js';
import { createCollectors } from './src/collectors/index.js';
import { Scheduler } from './src/scheduler.js';
import { Summarizer } from './src/summarize.js';
import { registerRpc } from './src/rpc.js';
import { handleRpc } from './src/handlers.js';

export const name = 'ai-intel-host';

export function apply(ctx, config = {}) {
  return ctx.inject(['connection'], async (ready) => {
    const dataDir = resolveDataDir(config);
    await mkdir(dataDir, { recursive: true, mode: 0o700 });

    const logger = typeof ready.logger === 'function' ? ready.logger('ai-intel') : console;
    const store = await Store.open({ dir: dataDir, logger });
    const settings = await loadSettings(dataDir, logger);
    const collectors = createCollectors();
    const credentials = typeof ready.get === 'function' ? ready.get('credentials') : undefined;
    const llm = typeof ready.get === 'function' ? ready.get('llm') : undefined;
    const summarizer = new Summarizer({ llm, store, settings, dataDir, logger });
    const scheduler = new Scheduler({ store, settings, collectors, logger, credentials, summarizer });

    const service = { dataDir, store, settings, collectors, scheduler, summarizer, llm, logger, credentials };

    ctx.effect(
      () => registerRpc(ready, 'ai-intel', (method, payload, signal) => (
        handleRpc(service, method, payload, signal)
      )),
      'ai-intel: rpc',
    );

    ctx.effect(() => {
      scheduler.start();
      return () => scheduler.stop();
    }, 'ai-intel: scheduler');

    try {
      logger.info?.(`AI Intel host ready: ${dataDir}`);
    } catch {
      // Logging must never prevent the plugin from loading.
    }
  });
}
