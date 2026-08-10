import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/env";

const protectedPrefixes = ["/dashboard", "/invoices", "/customers", "/reports", "/expenses", "/settings"];
const guestRoutes = ["/login", "/register", "/forgot-password"];

export async function updateSession(request: NextRequest) {
  const { url, publishableKey } = getSupabaseConfig();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, publishableKey, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll(cookiesToSet) {
      cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
    },
  } });
  const { data, error } = await supabase.auth.getClaims();
  const authenticated = Boolean(data?.claims) && !error;
  const path = request.nextUrl.pathname;
  if (!authenticated && protectedPrefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    const loginUrl = request.nextUrl.clone(); loginUrl.pathname = "/login"; loginUrl.searchParams.set("next", `${path}${request.nextUrl.search}`); return NextResponse.redirect(loginUrl);
  }
  if (authenticated && guestRoutes.includes(path)) { const dashboardUrl = request.nextUrl.clone(); dashboardUrl.pathname = "/dashboard"; dashboardUrl.search = ""; return NextResponse.redirect(dashboardUrl); }
  return response;
}
