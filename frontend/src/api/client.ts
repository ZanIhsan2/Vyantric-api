import type { ApiErrorEnvelope, ApiFieldError, ApiSuccessEnvelope } from '../types/api';

const DEFAULT_BASE_URL = 'http://localhost:3000';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly errors: ApiFieldError[];
  readonly retryAfterSeconds: number | null;
  readonly isNetworkError: boolean;

  constructor(
    status: number,
    message: string,
    errors: ApiFieldError[] = [],
    options: { retryAfterSeconds?: number | null; isNetworkError?: boolean } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.retryAfterSeconds = options.retryAfterSeconds ?? null;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

export interface ApiResult<T, M = { note?: string | null }> {
  data: T;
  message: string;
  meta?: M;
}

async function request<T, M = { note?: string | null }>(
  path: string,
  init: RequestInit = {},
): Promise<ApiResult<T, M>> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      signal: init.signal ?? controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timeoutId);
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    throw new ApiError(
      0,
      isAbort
        ? 'Request timed out while contacting the Vyantric API server.'
        : 'Unable to reach Vyantric API server. Ensure the backend is running.',
      [],
      { isNetworkError: true },
    );
  }

  window.clearTimeout(timeoutId);

  const retryHeader = response.headers.get('Retry-After');
  const retryAfterSeconds = retryHeader && /^\d+$/.test(retryHeader) ? Number(retryHeader) : null;

  let payload: ApiSuccessEnvelope<T, M> | ApiErrorEnvelope | null = null;
  try {
    payload = (await response.json()) as ApiSuccessEnvelope<T, M> | ApiErrorEnvelope;
  } catch {
    throw new ApiError(
      response.status,
      response.ok
        ? 'Unexpected non-JSON response from API.'
        : `Server returned HTTP ${response.status}.`,
      [],
      { retryAfterSeconds },
    );
  }

  if (!response.ok || !payload || payload.success === false) {
    const errBody = payload as ApiErrorEnvelope | null;
    throw new ApiError(
      response.status,
      errBody?.message || `Request failed with status ${response.status}.`,
      Array.isArray(errBody?.errors) ? errBody.errors : [],
      { retryAfterSeconds },
    );
  }

  return {
    data: payload.data,
    message: payload.message,
    meta: payload.meta,
  };
}

export const apiClient = {
  get: <T, M = { note?: string | null }>(path: string, signal?: AbortSignal) =>
    request<T, M>(path, { method: 'GET', signal }),
  post: <T, B, M = { note?: string | null }>(path: string, body: B) =>
    request<T, M>(path, { method: 'POST', body: JSON.stringify(body) }),
};
