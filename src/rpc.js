const BODY_LIMIT = 1024 * 1024;

function response(rpcId, result) {
  return Response.json({ type: 'server-response', rpcId, result });
}

function failure(code) {
  return { ok: false, error: { code, message: code, details: {} } };
}

/**
 * Register the plugin's management RPC on DSH's connection fetch registry.
 * The client calls it with connection.rpc.call('/api', 'ai-intel', ...).
 */
export function registerRpc(ctx, endpoint, dispatch) {
  if (typeof ctx?.connection?.fetch?.register !== 'function') {
    throw new TypeError('DSH connection.fetch registry is required');
  }

  return ctx.connection.fetch.register({
    path: `/api/${endpoint}`,
    methods: ['POST'],
    requestBody: 'buffered',
    async fetch(request) {
      if (request.method !== 'POST') return new Response('method not allowed', { status: 405 });
      const type = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
      if (type !== 'application/json') return new Response('content type must be application/json', { status: 415 });
      const length = Number(request.headers.get('content-length'));
      if (Number.isFinite(length) && length > BODY_LIMIT) return new Response('payload too large', { status: 413 });

      let message;
      try {
        message = await request.json();
      } catch {
        return response('invalid', failure('bad-request'));
      }

      const rpcId = typeof message?.rpcId === 'string' ? message.rpcId : 'invalid';
      const call = message?.payload;
      if (message?.type !== 'client-request'
        || typeof message?.rpcId !== 'string'
        || message?.method !== endpoint
        || !call || typeof call.method !== 'string'
        || !Object.hasOwn(call, 'payload')) {
        return response(rpcId, failure('bad-request'));
      }

      try {
        const value = await dispatch(call.method, call.payload, request.signal);
        return response(rpcId, { ok: true, value });
      } catch (error) {
        const code = typeof error?.code === 'string' && error.code ? error.code : 'internal';
        if (code === 'internal') {
          const log = typeof ctx.logger === 'function' ? ctx.logger('ai-intel') : null;
          try {
            log?.warn?.('AI Intel RPC failed', error?.message ?? error);
          } catch {
            // Logging must never replace the RPC response.
          }
        }
        return response(rpcId, failure(code));
      }
    },
  });
}
