import { secureStorage } from '@/lib/storage';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1').replace(
  /\/$/,
  '',
);

const ACCESS_KEY = 'homefit.access';
const REFRESH_KEY = 'homefit.refresh';

export type Tokens = { access: string; refresh: string };

let tokens: Tokens | null = null;
let refreshing: Promise<string | null> | null = null;
let onSessionExpired: (() => void) | null = null;

export const tokenStore = {
  async load(): Promise<Tokens | null> {
    const [access, refresh] = await Promise.all([
      secureStorage.get(ACCESS_KEY),
      secureStorage.get(REFRESH_KEY),
    ]);
    tokens = access && refresh ? { access, refresh } : null;
    return tokens;
  },
  async save(next: Tokens) {
    tokens = next;
    await Promise.all([
      secureStorage.set(ACCESS_KEY, next.access),
      secureStorage.set(REFRESH_KEY, next.refresh),
    ]);
  },
  async clear() {
    tokens = null;
    await Promise.all([secureStorage.remove(ACCESS_KEY), secureStorage.remove(REFRESH_KEY)]);
  },
  get refresh() {
    return tokens?.refresh ?? null;
  },
};

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, data: unknown) {
    super(extractMessage(data) ?? `Ошибка сервера (${status})`);
    this.status = status;
    this.data = data;
  }

  /** Field → first message, for mapping onto form inputs. */
  get fieldErrors(): Record<string, string> {
    const out: Record<string, string> = {};
    if (this.data && typeof this.data === 'object') {
      for (const [key, value] of Object.entries(this.data as Record<string, unknown>)) {
        const msg = Array.isArray(value) ? value[0] : value;
        if (typeof msg === 'string') out[key] = msg;
      }
    }
    return out;
  }

  get code(): string | undefined {
    const c = (this.data as { code?: unknown } | null)?.code;
    return Array.isArray(c) ? c[0] : typeof c === 'string' ? c : undefined;
  }
}

function extractMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const record = data as Record<string, unknown>;
  const detail = record.detail ?? record.non_field_errors;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail) && typeof detail[0] === 'string') return detail[0];
  for (const value of Object.values(record)) {
    if (typeof value === 'string') return value;
    if (Array.isArray(value) && typeof value[0] === 'string') return value[0];
  }
  return undefined;
}

export class NetworkError extends Error {
  constructor() {
    super('Нет соединения с сервером. Проверьте интернет.');
  }
}

async function refreshAccess(): Promise<string | null> {
  if (!tokens?.refresh) return null;
  refreshing ??= (async () => {
    try {
      const res = await fetch(`${API_URL}/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: tokens?.refresh }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as Partial<Tokens>;
      if (!data.access) return null;
      await tokenStore.save({ access: data.access, refresh: data.refresh ?? tokens!.refresh });
      return data.access;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
};

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, auth = true } = opts;
  let url = `${API_URL}${path}`;
  if (query) {
    const qs = Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
      .join('&');
    if (qs) url += `?${qs}`;
  }

  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const send = (access?: string | null) =>
    fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && access ? { Authorization: `Bearer ${access}` } : {}),
      },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });

  let res: Response;
  try {
    res = await send(tokens?.access);
    if (res.status === 401 && auth && tokens?.refresh) {
      const access = await refreshAccess();
      if (!access) {
        await tokenStore.clear();
        onSessionExpired?.();
        throw new ApiError(401, { detail: 'Сессия истекла. Войдите снова.' });
      }
      res = await send(access);
    }
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new NetworkError();
  }

  if (res.status === 204 || res.status === 205) return undefined as T;
  const text = await res.text();
  const data = text ? safeJson(text) : undefined;
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text.slice(0, 200) };
  }
}
