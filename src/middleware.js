import { NextResponse } from "next/server";

const roleRoutes = {
  admin: "/admin",
  doctor: "/doctor",
  patient: "/patient",
  receptionist: "/receptionist",
};

const protectedPrefixes = ["/admin", "/doctor", "/patient", "/receptionist"];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/login" ||
    pathname === "/tv-display" ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("token")?.value;
  const userCookie = request.cookies.get("user")?.value;

  const isProtected = protectedPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isProtected) {
    if (!token || !userCookie) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    try {
      const user = JSON.parse(userCookie);
      const role = user.role?.toLowerCase();
      const allowedPrefix = roleRoutes[role];

      if (!allowedPrefix || !pathname.startsWith(allowedPrefix)) {
        return NextResponse.redirect(new URL(allowedPrefix || "/login", request.url));
      }
    } catch {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (pathname === "/") {
    if (token && userCookie) {
      try {
        const user = JSON.parse(userCookie);
        const role = user.role?.toLowerCase();
        const dest = roleRoutes[role] || "/login";
        return NextResponse.redirect(new URL(dest, request.url));
      } catch {
        return NextResponse.redirect(new URL("/login", request.url));
      }
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
