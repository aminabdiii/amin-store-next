import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import type { ApiFailure, User } from "@/lib/contracts";
import { siteUrl } from "@/lib/site";
import { endpointAccess } from "@/lib/store-endpoints";
import { apiUrl, upstream } from "@/lib/upstream";

const accessCookie = "amin_access";
const refreshCookie = "amin_refresh";
const headers = { "Cache-Control": "private, no-store" };
const sessionPath = "/api/store";
const expiredCodes = new Set(["UNAUTHORIZED", "INVALID_TOKEN", "SESSION_EXPIRED"]);

function failure(status: number, code: string, message: string) {
  return NextResponse.json({ statusCode: status, code, message }, { status, headers });
}

function unauthorized() {
  return failure(401, "SESSION_EXPIRED", "Please sign in again.");
}

function cookieOptions(request: NextRequest, path: string, maxAge: number) {
  return {
    path,
    maxAge,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: siteUrl.protocol === "https:" || request.nextUrl.protocol === "https:",
  };
}

function clearSession(request: NextRequest, response: NextResponse) {
  response.cookies.set(accessCookie, "", cookieOptions(request, sessionPath, 0));
  response.cookies.set(refreshCookie, "", cookieOptions(request, sessionPath, 0));
}

function browserResponse(response: Response) {
  const outgoing = new Headers(headers);
  for (const key of ["x-request-id", "retry-after"]) {
    const value = response.headers.get(key);
    if (value) outgoing.set(key, value);
  }
  if (response.status !== 204) outgoing.set("Content-Type", "application/json");
  return new NextResponse(response.body, { status: response.status, headers: outgoing });
}

async function startSession(request: NextRequest, response: Response) {
  if (!response.ok) return browserResponse(response);

  const data: {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    user?: User | undefined;
  } = await response.json();

  if (!data.accessToken || !data.refreshToken || !Number.isInteger(data.expiresIn)) {
    return failure(502, "INVALID_SESSION", "The store returned an invalid session.");
  }
  const outgoing = NextResponse.json({ user: data.user }, { status: response.status, headers });
  outgoing.cookies.set(accessCookie, data.accessToken, cookieOptions(request, sessionPath, data.expiresIn));
  outgoing.cookies.set(
    refreshCookie,
    data.refreshToken,
    cookieOptions(request, sessionPath, 30 * 24 * 60 * 60),
  );
  return outgoing;
}

async function rotate(request: NextRequest, access: string | undefined) {
  const refresh = request.cookies.get(refreshCookie)?.value;
  if (!refresh) {
    const response = unauthorized();
    clearSession(request, response);
    return response;
  }

  // Another request may have already rotated this browser's session while it waited for the lock.
  if (access) {
    const status = await upstream(apiUrl("/users/me"), {
      headers: { Authorization: `Bearer ${access}` },
    });
    await status.body?.cancel();
    if (status.ok) return new NextResponse(null, { status: 204, headers });
    if (status.status !== 401 && status.status !== 403) {
      return failure(status.status, "SESSION_UNAVAILABLE", "Could not check the session.");
    }
  }

  const response = await upstream(apiUrl("/auth/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: refresh }),
  });
  const result = await startSession(request, response);
  if (response.status === 401 || response.status === 403) clearSession(request, result);
  return result;
}

async function handler(request: NextRequest, { params }: RouteContext<"/api/store/[...path]">) {
  const { path: segments } = await params;
  if (segments.some((segment) => !/^[\w-]+$/.test(segment))) {
    return failure(404, "NOT_FOUND", "Endpoint not found.");
  }
  const path = "/" + segments.join("/");
  const access = endpointAccess(path, request.method);
  if (!access) return failure(404, "NOT_FOUND", "Endpoint not found.");

  if (request.method !== "GET") {
    const origin = request.headers.get("origin");
    const expected = process.env.SITE_URL ? siteUrl.origin : request.nextUrl.origin;
    if (origin !== expected || request.headers.get("sec-fetch-site") === "cross-site") {
      return failure(403, "INVALID_ORIGIN", "This request must come from the store.");
    }
  }

  const token = request.cookies.get(accessCookie)?.value;
  const hasRefresh = Boolean(request.cookies.get(refreshCookie)?.value);
  const isLogout = path === "/auth/logout";
  const wantsRefresh = path === "/auth/refresh";
  const isPassword = path === "/auth/password";
  const isLogin = path === "/auth/login" || path === "/auth/register";
  const forgetSession = isLogout && request.nextUrl.searchParams.has("local");

  if (forgetSession) {
    const response = new NextResponse(null, { status: 204, headers });
    clearSession(request, response);
    return response;
  }

  try {
    if (wantsRefresh) return await rotate(request, token);
    if (access === "private" && !token) {
      return hasRefresh
        ? failure(401, "ACCESS_EXPIRED", "Your session needs to be refreshed.")
        : unauthorized();
    }

    const url = apiUrl(path);
    url.search = request.nextUrl.search;
    const upstreamHeaders = new Headers({ Accept: "application/json" });
    if (token && access === "private") upstreamHeaders.set("Authorization", `Bearer ${token}`);
    for (const key of ["content-type", "idempotency-key"]) {
      const value = request.headers.get(key);
      if (value) upstreamHeaders.set(key, value);
    }
    const response = await upstream(url, {
      method: request.method,
      headers: upstreamHeaders,
      body: request.body,
      duplex: "half",
    });

    if (isLogin) return await startSession(request, response);
    if (access === "private" && response.status === 401 && hasRefresh) {
      const rejected: ApiFailure = await response.clone().json();
      if (rejected.code && expiredCodes.has(rejected.code)) {
        await response.body?.cancel();
        return failure(401, "ACCESS_EXPIRED", "Your session needs to be refreshed.");
      }
    }
    const outgoing = browserResponse(response);
    if ((isLogout || isPassword) && response.ok) clearSession(request, outgoing);
    if (response.ok && request.method !== "GET" && segments[0] === "admin" && segments[1] === "articles") {
      revalidateTag("articles", { expire: 0 });
      for (const prefix of ["", "/fa"]) {
        revalidatePath(prefix + "/home");
        revalidatePath(prefix + "/articles");
        if (segments[2]) revalidatePath(prefix + "/articles/" + segments[2]);
      }
    }
    if (response.ok && request.method !== "GET" && segments[0] === "admin") {
      const resource = segments[1];
      if (["features", "faqs", "brands", "categories"].includes(resource)) {
        revalidateTag(resource, { expire: 0 });
      }
      if (resource === "products") revalidateTag("sitemap-products", { expire: 0 });
    }
    return outgoing;
  } catch {
    return failure(503, "API_UNAVAILABLE", "This service is temporarily unavailable. Please try again.");
  }
}

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
