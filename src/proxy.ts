import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, newSessionToken, sessionCookieOptions, verifySession } from "@/lib/session-token";

// Issues the signed anonymous session cookie on page views so votes and
// posts can be tied to a session. No personal data is involved.
export async function proxy(request: NextRequest) {
  // Only page loads get a new session. A POST (server action) without a valid
  // cookie is refused downstream, which stops naive scripted submissions.
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();

  // Optimistic admin gate (every admin page and action still verifies the session in the database).
  const path = request.nextUrl.pathname;
  if (path.startsWith("/admin") && path !== "/admin/login" && !request.cookies.has("gl_admin")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  const existing = request.cookies.get(SESSION_COOKIE)?.value;
  if (await verifySession(existing)) return NextResponse.next();

  const token = await newSessionToken();
  // Make the new cookie visible to this same request's Server Components.
  request.cookies.set(SESSION_COOKIE, token);
  const res = NextResponse.next({ request });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return res;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|icon.svg|robots.txt|sitemap.xml|favicon.ico).*)",
      missing: [{ type: "header", key: "next-router-prefetch" }],
    },
  ],
};
