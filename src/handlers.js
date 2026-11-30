import { applySettingsPatch, sanitizeSettings } from './settings.js';

const BOARDS = new Set([
  'all', 'policy', 'dsh',
  'ai-modeling', 'ai-pcb', 'ai-coding', 'trending',
]);
const SORTS = new Set(['latest', 'hot', 'weekly', 'stars']);

function rpcError(code, message = code) {
  const error = new Error(message);
  error.code = code;
  return error;
}

function asRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {};
}


function status(service) {
  const schedule = service.scheduler.status();
  return {
    running: schedule.running,
    runId: schedule.runId,
    lastRunAt: schedule.lastRunAt,
    unread: service.store.unreadCount(),
    total: service.store.size(),
    favorites: service.store.favoriteCount(),
    counts: service.store.counts(),
    sources: schedule.sources,
  };
}

function snapshot(service, input) {
  const board = typeof input.board === 'string' && BOARDS.has(input.board)
    ? input.board
    : 'all';
  const sort = typeof input.sort === 'string' && SORTS.has(input.sort)
    ? input.sort
    : (board === 'dsh' ? 'weekly' : 'latest');
  const query = typeof input.query === 'string' ? input.query.slice(0, 200) : '';
  const subBoard = typeof input.subBoard === 'string' ? input.subBoard.slice(0, 40) : undefined;
  const tag = typeof input.tag === 'string' ? input.tag.slice(0, 40) : undefined;
  const limit = Math.max(1, Math.min(100, Number(input.limit) || 20));
  const offset = Math.max(0, Math.min(10_000, Number(input.offset) || 0));

  const result = service.store.query({ board, subBoard, tag, query, sort, limit, offset });
  return {
    ...result,
    board,
    sort,
    lastRunAt: service.store.state.lastRunAt,
  };
}

/** Dispatch one client request. Throws an Error with a stable `code` on failure. */
export async function handleRpc(service, method, payload, signal) {
  const input = asRecord(payload);

  switch (method) {
    case 'status':
      return status(service);

    case 'snapshot':
      return snapshot(service, input);

    case 'refresh':
      return service.scheduler.run('manual');

    case 'markRead':
      if (input.all !== true) throw rpcError('bad-request', 'markRead requires { all: true }');
      service.store.markReadAll();
      await service.store.saveState();
      return { unread: 0 };

    case 'toggleFavorite': {
      if (typeof input.id !== 'string' || !input.id) {
        throw rpcError('bad-request', 'toggleFavorite requires an id');
      }
      const result = await service.store.toggleFavorite(input.id);
      return { ...result, favorites: service.store.favoriteCount() };
    }

    case 'settings.get':
      return { settings: sanitizeSettings(service.settings) };

    case 'summarize': {
      if (typeof input.id !== 'string' || !input.id) throw rpcError('bad-request', 'summarize requires an id');
      if (!service.summarizer) throw rpcError('llm-unavailable', 'Summary service is unavailable');
      const record = await service.summarizer.summarizeNow(input.id);
      return { item: service.store.getItem(input.id), summary: record };
    }

    case 'models':
      if (!service.summarizer) return { providers: [] };
      return service.summarizer.listModels();

    case 'settings.set': {
      const patch = asRecord(input.settings ?? input);
      const previousInterval = Number(service.settings.refreshIntervalMinutes) || 15;
      const next = await applySettingsPatch(service.dataDir, service.settings, patch);
      for (const key of Object.keys(service.settings)) delete service.settings[key];
      Object.assign(service.settings, next);
      if (Number(service.settings.refreshIntervalMinutes) !== previousInterval) {
        service.scheduler?.reschedule?.();
      }
      return { settings: sanitizeSettings(service.settings) };
    }

    default:
      throw rpcError('unknown-method', `unknown method: ${method}`);
  }
}
