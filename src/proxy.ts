import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Only checks that a session cookie exists, so signed-out visitors are
// redirected early. The session itself is validated in getCurrentUser().
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/items/:path*",
    "/collections/:path*",
    "/search/:path*",
    "/favorites/:path*",
    "/recently-used/:path*",
  ],
};
