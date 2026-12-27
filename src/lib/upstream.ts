import "server-only";
import { ApiError } from "./api-error";

type UpstreamOptions = RequestInit & { duplex?: "half" };
export type Query = Record<string, string | number | boolean | null | undefined>;

export function apiUrl(path: string, query: Query = {}) {
  const base = new URL(process.env.API_BASE_URL || "http://127.0.0.1:3001/api/v1");
  if (!["http:", "https:"].includes(base.protocol) || base.username || base.password) {
    throw new Error("API_BASE_URL must be an HTTP(S) URL without credentials.");
  }
  base.pathname = base.pathname.replace(/\/+$/, "") + path;
  base.search = "";
  base.hash = "";
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      base.searchParams.set(key, String(value));
    }
  }
  return base;
}

export function upstream(url: URL, init: UpstreamOptions = {}) {
  const timeout = Number(process.env.API_TIMEOUT_MS || 8000);
  return fetch(url, {
    cache: "no-store",
    ...init,
    redirect: "error",
    signal: AbortSignal.timeout(timeout),
  });
}

export async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError({
      ...data,
      statusCode: response.status,
      requestId: data.requestId ?? response.headers.get("x-request-id"),
    });
  }
  return data;
}
