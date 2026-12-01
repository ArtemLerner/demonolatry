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

/**
 * Security headers applied to every response.
 * Defense-in-depth against XSS, clickjacking, MIME sniffing, and referrer leakage.
 */
function securityHeaders(response: NextResponse): NextResponse {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://js.challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self' https:",
    "frame-src 'self' https://challenges.cloudflare.com",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "block-all-mixed-content",
    "upgrade-insecure-requests",
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()"
  );
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip static assets
  if (STATIC_PREFIXES.some((p) => pathname.startsWith(p))) {
    return securityHeaders(NextResponse.next());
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
    return securityHeaders(NextResponse.next());
  }

  const session = request.cookies.get("session")?.value;
  const isLogin = pathname === "/admin/login";

  if (!session) {
    if (isLogin) return securityHeaders(NextResponse.next());
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return securityHeaders(NextResponse.redirect(loginUrl));
  }

  return securityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next|.*\\..*|favicon.ico|robots.txt|sitemap.xml).*)"],
};
