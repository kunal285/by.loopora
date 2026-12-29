import { NextResponse } from "next/server";

const SESSION_COOKIE_NAME = "loopora_session";

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Allow login page and public assets
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Guard all other /admin routes at the edge/proxy layer;
  // server components and API routes also independently verify the session cookie.
  if (pathname.startsWith("/admin")) {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!sessionCookie) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
