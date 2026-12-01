export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:7600/api/v1";

/** Calls the Express API and returns the `data` field, or throws a readable error. */
export async function apiFetch<T>(
  path: string,
  { body, signal }: { body?: unknown; signal?: AbortSignal } = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: signal ?? AbortSignal.timeout(8000),
    });
  } catch {
    throw new Error("Cannot reach the store server. Please try again.");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    throw new Error(result?.error?.message || "Request failed. Please try again.");
  }
  return result.data as T;
}
