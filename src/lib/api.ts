'use client';

/**
 * Browser API client for the Toast backend.
 *
 * Holds the short-lived access token in memory (with a localStorage mirror so a
 * refresh survives a reload) and transparently retries once through
 * /auth/refresh when the token has expired.
 */

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const ACCESS_KEY = 'toast.accessToken';
const REFRESH_KEY = 'toast.refreshToken';
const RESTAURANT_KEY = 'toast.restaurantId';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: { field: string; message: string }[];

  constructor(status: number, message: string, code = 'error', details?: { field: string; message: string }[]) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }

  /** Field-keyed messages, for inline form errors. */
  get fieldErrors(): Record<string, string> {
    return Object.fromEntries((this.details ?? []).map((d) => [d.field, d.message]));
  }
}

let accessToken: string | null = null;

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    // Private mode or blocked site data — the app still works, just not across reloads.
    return null;
  }
}

export const tokens = {
  get access() {
    if (accessToken) return accessToken;
    accessToken = storage()?.getItem(ACCESS_KEY) ?? null;
    return accessToken;
  },
  get refresh() {
    return storage()?.getItem(REFRESH_KEY) ?? null;
  },
  set(access: string, refresh?: string) {
    accessToken = access;
    storage()?.setItem(ACCESS_KEY, access);
    if (refresh) storage()?.setItem(REFRESH_KEY, refresh);
  },
  clear() {
    accessToken = null;
    const store = storage();
    store?.removeItem(ACCESS_KEY);
    store?.removeItem(REFRESH_KEY);
    store?.removeItem(RESTAURANT_KEY);
  },
};

export const activeRestaurant = {
  get(): string | null {
    return storage()?.getItem(RESTAURANT_KEY) ?? null;
  },
  set(id: string) {
    storage()?.setItem(RESTAURANT_KEY, id);
  },
  clear() {
    storage()?.removeItem(RESTAURANT_KEY);
  },
};

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Skip the Authorization header — used by login/register and public routes. */
  anonymous?: boolean;
  query?: Record<string, string | number | boolean | undefined | null>;
}

function buildUrl(path: string, query?: RequestOptions['query']) {
  const url = new URL(`${API_URL}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function parse(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { error: { message: text } };
  }
}

let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  // Collapse concurrent 401s into a single refresh call.
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    const refreshToken = tokens.refresh;
    if (!refreshToken) return false;
    try {
      const response = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return false;
      const payload = await response.json();
      tokens.set(payload.data.tokens.accessToken, payload.data.tokens.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

async function send<T>(path: string, options: RequestOptions = {}, isRetry = false): Promise<T> {
  const { body, anonymous, query, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  if (!anonymous) {
    const token = tokens.access;
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
    const restaurantId = activeRestaurant.get();
    if (restaurantId) requestHeaders['X-Restaurant-Id'] = restaurantId;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      ...rest,
      headers: requestHeaders,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.', 'network');
  }

  if (response.status === 401 && !anonymous && !isRetry) {
    if (await refreshSession()) return send<T>(path, options, true);
    tokens.clear();
  }

  const payload = await parse(response);

  if (!response.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(
      response.status,
      error.message ?? 'Something went wrong. Please try again.',
      error.code ?? 'error',
      error.details,
    );
  }

  return (payload?.data ?? payload) as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => send<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    send<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    send<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    send<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions) => send<T>(path, { ...options, method: 'DELETE' }),
};

/** Returns `{ data, meta }` for endpoints that paginate. */
export async function getPaginated<T>(
  path: string,
  query?: RequestOptions['query'],
): Promise<{ data: T[]; meta: import('./types').PageMeta }> {
  const url = buildUrl(path, query);
  const token = tokens.access;
  const restaurantId = activeRestaurant.get();

  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(restaurantId ? { 'X-Restaurant-Id': restaurantId } : {}),
    },
    credentials: 'include',
  });

  if (response.status === 401 && (await refreshSession())) return getPaginated<T>(path, query);

  const payload = await parse(response);
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.error?.message ?? 'Something went wrong',
      payload?.error?.code,
      payload?.error?.details,
    );
  }
  return { data: payload.data ?? [], meta: payload.meta };
}

/** SWR fetcher: `useSWR('/orders', fetcher)`. */
export const fetcher = <T>(path: string) => api.get<T>(path);
