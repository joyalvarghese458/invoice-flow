import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";
import { getProcessDiagnostics, logServerTiming } from "@/lib/server-logger";

const protectedPrefixes = ["/dashboard", "/invoices", "/customers", "/reports", "/expenses", "/settings"];
const guestRoutes = ["/login", "/register", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  const proxyStartedAt = performance.now();
  const authStartedAt = performance.now();
  const traceId = crypto.randomUUID();
  const path = request.nextUrl.pathname;
  const isDashboard = path === "/dashboard";
  const requestCategory = path.startsWith("/api/") ? "API"
    : request.headers.get("next-router-prefetch") === "1" || request.headers.get("purpose") === "prefetch" ? "prefetch"
    : request.headers.get("rsc") === "1" ? "RSC"
    : request.headers.get("sec-fetch-dest") === "document" ? "document"
    : "unknown";
  const timingDetails = { traceId, pathname: path, method: request.method, requestCategory, ...getProcessDiagnostics() };
  const { url, publishableKey } = getSupabaseConfig();
  const requestHeaders = new Headers(request.headers);
  ["x-verified-supabase-user", "x-internal-request-trace", "x-internal-request-path", "x-internal-request-method", "x-internal-request-category"].forEach((header) => requestHeaders.delete(header));
  requestHeaders.set("x-internal-request-trace", traceId);
  requestHeaders.set("x-internal-request-path", path);
  requestHeaders.set("x-internal-request-method", request.method);
  requestHeaders.set("x-internal-request-category", requestCategory);
  const nextResponse = () => NextResponse.next({ request: { headers: requestHeaders } });
  const pendingCookies: Array<{ name: string; value: string; options: CookieOptions }> = [];
  let response = nextResponse();
  const supabase = createServerClient(url, publishableKey, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll(cookiesToSet) {
      pendingCookies.push(...cookiesToSet);
      cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
      response = nextResponse();
      cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
    },
  } });
  const { data, error } = await supabase.auth.getClaims();
  if (isDashboard) logServerTiming("dashboard:proxy-auth", authStartedAt, { ...timingDetails, authSource: "get-claims" });
  const claims = data?.claims;
  const authenticated = Boolean(claims) && !error;
  if (authenticated && claims?.sub) {
    requestHeaders.set("x-verified-supabase-user", encodeURIComponent(JSON.stringify({ id: claims.sub, email: claims.email, user_metadata: claims.user_metadata ?? {} })));
    response = nextResponse();
    pendingCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  }
  if (!authenticated && protectedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    const loginUrl = request.nextUrl.clone(); loginUrl.pathname = "/login"; loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`);
    if (isDashboard) logServerTiming("dashboard:proxy-total", proxyStartedAt, timingDetails);
    return NextResponse.redirect(loginUrl);
  }
  if (authenticated && guestRoutes.includes(path)) { const dashboardUrl = request.nextUrl.clone(); dashboardUrl.pathname = "/dashboard"; dashboardUrl.search = ""; return NextResponse.redirect(dashboardUrl); }
  if (isDashboard) logServerTiming("dashboard:proxy-total", proxyStartedAt, timingDetails);
  return response;
}
