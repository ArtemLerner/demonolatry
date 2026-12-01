import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createSupabaseServiceRole } from "@/lib/supabase/server";

/**
 * Simple string hash for IP obfuscation (we never store raw IPs).
 */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

const STATIC_PREFIXES = ["/_next", "/favicon.ico", "/robots.txt", "/sitemap.xml"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets
  if (STATIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin");

  /* ═════════════════════════════════════════════════════════════════
     1. Visitor tracking (public pages only)
     ═════════════════════════════════════════════════════════════════ */
  if (!isAdminRoute && !isAdminApi && !pathname.startsWith("/api/")) {
    try {
      const supabase = createSupabaseServiceRole();
      const forwarded = request.headers.get("x-forwarded-for");
      const ip = forwarded ? forwarded.split(",")[0].trim() : undefined;

      await supabase.from("page_visits").insert({
        path: pathname,
        referrer: request.headers.get("referer") || undefined,
        user_agent: request.headers.get("user-agent") || undefined,
        ip_hash: ip ? simpleHash(ip) : undefined,
      });
    } catch {
      // Never block a page load because tracking failed.
    }
  }

  /* ═════════════════════════════════════════════════════════════════
     2. Admin auth protection
     ═════════════════════════════════════════════════════════════════ */
  if (!isAdminRoute && !isAdminApi) {
    return NextResponse.next();
  }

  const session = request.cookies.get("session")?.value;
  const isLogin = pathname === "/admin/login";

  if (!session) {
    if (isLogin) return NextResponse.next();
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|.*\\..*|favicon.ico|robots.txt|sitemap.xml).*)"],
};
