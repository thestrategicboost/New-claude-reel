import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

// Toutes les pages sont privées, sauf la page de connexion.
export async function proxy(request: NextRequest) {
  const ok = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (ok) return NextResponse.next();

  const url = new URL("/connexion", request.url);
  const from = request.nextUrl.pathname;
  if (from !== "/") url.searchParams.set("depuis", from);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!connexion|api/veille/|_next/static|_next/image|favicon.ico|fonts/|robots.txt).*)"],
};
