/**
 * proxy.ts — Next.js 16
 *
 * Replaces the deprecated middleware.ts. Runs on Node.js runtime (not Edge).
 * Export the function as `proxy` (not `middleware`).
 *
 * Handles:
 *  - Redirecting unauthenticated users away from protected routes
 *  - Redirecting authenticated users away from auth pages
 *
 * The auth token is an httpOnly cookie set by your backend on login.
 * It is never readable by client JS, which prevents XSS token theft.
 */

import { type NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/settings", "/profile", "/account"];
const AUTH_ONLY_ROUTES = ["/login", "/register"];

export default function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Replace "auth_token" with the cookie name your backend actually sets.
  const token = request.cookies.get("auth_token")?.value;
  const isAuthenticated = Boolean(token);

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  if (isProtected && !isAuthenticated) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  const isAuthOnly = AUTH_ONLY_ROUTES.some((r) => pathname.startsWith(r));
  if (isAuthOnly && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except Next.js internals and static assets
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
