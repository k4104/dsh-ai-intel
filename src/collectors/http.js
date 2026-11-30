const DEFAULT_TIMEOUT = 20_000;

async function request(url, {
  signal,
  timeoutMs = DEFAULT_TIMEOUT,
  headers = {},
  accept = 'application/json, text/plain, */*',
} = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`timeout: ${url}`)), timeoutMs);
  const combined = signal
    ? AbortSignal.any([signal, controller.signal])
    : controller.signal;

  try {
    const response = await fetch(url, {
      signal: combined,
      redirect: 'follow',
      headers: {
        accept,
        'user-agent': 'dsh-ai-intel/0.1',
        ...headers,
      },
    });
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status} for ${url}`);
      error.status = response.status;
      throw error;
    }
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch JSON with a hard timeout and a readable error. */
export async function fetchJson(url, options = {}) {
  const response = await request(url, options);
  return response.json();
}

/** Fetch text/XML with a hard timeout and a readable error. */
export async function fetchText(url, options = {}) {
  const response = await request(url, {
    ...options,
    accept: options.accept || 'application/rss+xml, application/atom+xml, application/xml, text/xml, text/html, */*',
  });
  return response.text();
}
