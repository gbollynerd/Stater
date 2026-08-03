import { NextRequest, NextResponse } from "next/server";

// Lightweight gate: bounce unauthenticated users away from /app/*.
// (Full role checks happen server-side in the app layout/pages.)
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has("stater_session");
  if (!hasSession) {
    const url = req.nextUrl.clone();
    const next = req.nextUrl.pathname + req.nextUrl.search;
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(next)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*"],
};
