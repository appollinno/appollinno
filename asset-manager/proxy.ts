import { NextResponse, type NextRequest } from "next/server";

// Cheap gate: bounce visitors without a session cookie to /login. The cookie
// is fully validated against the database in every page/action (lib/auth.ts).
export function proxy(req: NextRequest) {
  if (!req.cookies.has("am_session")) {
    const url = new URL("/login", req.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|healthz|_next/|favicon.ico).*)"],
};
