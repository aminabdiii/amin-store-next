import { ApiError } from "@/lib/api-error";
import type { Page } from "@/lib/contracts";
import { notifySession, sessionGeneration } from "./authSession";

export { ApiError };

interface RequestOptions {
  method?: string;
  body?: unknown;
  headers?: HeadersInit;
  query?: Record<string, string | boolean | number | null | undefined>;
  signal?: AbortSignal;
  auth?: boolean;
}

async function transport<T>(path: string, options: RequestOptions = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }

  const headers = new Headers(options.headers);
  const multipart = options.body instanceof FormData;
  if (options.body !== undefined && !multipart) headers.set("Content-Type", "application/json");

  const timeout = AbortSignal.timeout(12_000);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  try {
    const response = await fetch(`/api/store${path}${params.size ? `?${params}` : ""}`, {
      method: options.method,
      headers,
      body: multipart ? options.body as FormData : JSON.stringify(options.body),
      signal,
      cache: "no-store",
    });
    const data = response.status === 204 ? null : await response.json();
    if (!response.ok) {
      throw new ApiError({
        ...data,
        statusCode: response.status,
        requestId: data?.requestId ?? response.headers.get("x-request-id"),
      });
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError || options.signal?.aborted) throw error;
    throw new ApiError({
      code: "API_UNAVAILABLE",
      message: "This service is temporarily unavailable. Please try again.",
    });
  }
}

let refreshing: Promise<unknown> | undefined;
const sessionMutations = new Set(["/auth/login", "/auth/register", "/auth/logout", "/auth/password"]);

function withSessionLock<T>(callback: () => Promise<T>) {
  return navigator.locks
    ? navigator.locks.request("amin-store-next:session", callback)
    : callback();
}

function refresh() {
  if (!refreshing) {
    const scheduled = withSessionLock(() => transport("/auth/refresh", { method: "POST" }));
    refreshing = scheduled.then((result) => result, (error) => {
      if (error instanceof ApiError && error.statusCode === 401) notifySession();
      throw error;
    }).finally(() => { refreshing = undefined; });
  }
  return refreshing;
}

export async function request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const generation = sessionGeneration();
  const send = () => sessionMutations.has(path)
    ? withSessionLock(() => transport<T>(path, options))
    : transport<T>(path, options);
  try {
    return await send();
  } catch (error) {
    if (options.auth === false || !(error instanceof ApiError) || error.code !== "ACCESS_EXPIRED") {
      throw error;
    }
    if (generation !== sessionGeneration()) throw error;
    await refresh();
    if (generation !== sessionGeneration()) throw error;
    return send();
  }
}

export async function allPages<T = unknown>(path: string, options: RequestOptions = {}) {
  const records: T[] = [];
  for (let page = 1; ; page++) {
    const result = await request<Page<T>>(path, {
      ...options,
      query: { ...options.query, page, limit: 100 },
    });
    records.push(...result.data);
    if (page >= result.meta.totalPages) return records;
  }
}

export function nextPage(lastPage: Page<unknown>) {
  return lastPage.meta.page < lastPage.meta.totalPages ? lastPage.meta.page + 1 : undefined;
}

export async function detail<T = unknown>(path: string) {
  try {
    return await request<T>(path, { auth: false });
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) return null;
    throw error;
  }
}
