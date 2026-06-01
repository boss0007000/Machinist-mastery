import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "tracker_session";
const hiddenRecoveryPath = process.env.TRACKER_RECOVERY_PATH ?? "/auth/recovery-portal";

function isPublicPath(pathname: string): boolean {
  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon")) return true;
  if (pathname.startsWith("/auth/passkey")) return true;
  if (pathname.startsWith(hiddenRecoveryPath)) return true;
  if (pathname.startsWith("/api/auth/passkey")) return true;
  if (pathname === "/api/auth/recovery" || pathname === "/api/auth/session" || pathname === "/api/auth/logout") return true;
  return false;
}

function isProtectedPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (pathname.startsWith("/api/state")) return true;
  if (pathname.startsWith("/api/calendar")) return true;
  return false;
}

async function isAuthenticated(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const secret = process.env.TRACKER_SESSION_SECRET;
  if (!secret) return false;

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isProtectedPath(pathname) || isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const authenticated = await isAuthenticated(request);
  if (authenticated) {
    return NextResponse.next();
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = "/auth/passkey";
  redirectUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/", "/api/:path*", "/auth/:path*"],
};
