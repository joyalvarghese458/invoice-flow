import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";
import { logServerTiming } from "@/lib/server-logger";

const protectedPrefixes = ["/dashboard", "/invoices", "/customers", "/reports", "/expenses", "/settings"];
const guestRoutes = ["/login", "/register", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  const authStartedAt = performance.now();
  const { url, publishableKey } = getSupabaseConfig();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete("x-verified-supabase-user");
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
  if (request.nextUrl.pathname === "/dashboard") logServerTiming("dashboard:proxy-auth", authStartedAt);
  const claims = data?.claims;
  const authenticated = Boolean(claims) && !error;
  if (authenticated && claims?.sub) {
    requestHeaders.set("x-verified-supabase-user", encodeURIComponent(JSON.stringify({ id: claims.sub, email: claims.email, user_metadata: claims.user_metadata ?? {} })));
    response = nextResponse();
    pendingCookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  }
  const path = request.nextUrl.pathname;
  if (!authenticated && protectedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    const loginUrl = request.nextUrl.clone(); loginUrl.pathname = "/login"; loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`); return NextResponse.redirect(loginUrl);
  }
  if (authenticated && guestRoutes.includes(path)) { const dashboardUrl = request.nextUrl.clone(); dashboardUrl.pathname = "/dashboard"; dashboardUrl.search = ""; return NextResponse.redirect(dashboardUrl); }
  return response;
}
