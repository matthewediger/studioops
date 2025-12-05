import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const WORKSPACE_COOKIE = "studioops-workspace";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Match /[workspace]/* routes (but not /api, /_next, etc.)
  const workspaceMatch = pathname.match(/^\/([^\/]+)/);

  if (workspaceMatch) {
    const workspaceSlug = workspaceMatch[1];

    // Skip non-workspace routes
    if (["api", "_next", "favicon.ico"].includes(workspaceSlug)) {
      return NextResponse.next();
    }

    const response = NextResponse.next();

    // Set the active workspace cookie
    response.cookies.set(WORKSPACE_COOKIE, workspaceSlug, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365, // 1 year
      path: "/",
    });

    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except static files and api routes we want to skip
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
