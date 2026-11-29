import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Protects /admin and /api/admin/* using the session cookie set by src/lib/auth.ts.
 * We read the encrypted "session" cookie and verify it via jose (done in lib/auth).
 * Middleware here only enforces the cookie's presence; route handlers/pages do full verification.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminApi = pathname.startsWith("/api/admin");

  if (!isAdminRoute && !isAdminApi) {
    return NextResponse.next();
  }

  const session = request.cookies.get("session")?.value;

  // Allow access to the login page and login API without a session.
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
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
