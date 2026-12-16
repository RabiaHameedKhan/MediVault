import { NextResponse } from "next/server";
import { verifySessionToken } from "./services/auth/tokenService";

const PROTECTED_PREFIXES = ["/dashboard", "/records", "/timeline", "/upload"];
const AUTH_PAGES = ["/login", "/register"];

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("medivault_session")?.value;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthPage = AUTH_PAGES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected && !isAuthPage) {
    return NextResponse.next();
  }

  const verified = sessionCookie ? await verifySessionToken(sessionCookie) : null;

  if (isProtected && !verified) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && verified) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/records/:path*",
    "/timeline/:path*",
    "/upload/:path*",
    "/login",
    "/register",
  ],
};
