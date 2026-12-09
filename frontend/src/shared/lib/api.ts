export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:7600/api/v1";

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResult<T> {
  data: T;
  meta?: PageMeta;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
  credentials?: RequestCredentials;
}

const TIMEOUT_MS = 10_000;

/** Calls the Express API. Returns the `data` and `meta` fields, or throws an ApiError with a readable message. */
export async function apiRequest<T>(
  path: string,
  { method, body, signal, credentials }: RequestOptions = {}
): Promise<ApiResult<T>> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: method ?? (body === undefined ? "GET" : "POST"),
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      credentials,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError("Cannot reach the store server. Please try again.", 0);
  }

  if (response.status === 204) return { data: undefined as T };

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new ApiError(result?.error?.message || "Request failed. Please try again.", response.status);
  }
  return { data: result.data as T, meta: result.meta };
}

/** Same as apiRequest, but returns only the `data` field. */
export async function apiFetch<T>(path: string, options?: RequestOptions): Promise<T> {
  return (await apiRequest<T>(path, options)).data;
}
