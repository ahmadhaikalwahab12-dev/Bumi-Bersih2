import { NextResponse } from "next/server";

// Daftar rute terproteksi yang mewajibkan pengguna login
const PROTECTED_ROUTES = [
  "/profile",
  "/edit-profile",
  "/my-crafts",
  "/manage-fanwork",
  "/fanwork-liked",
];

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("session")?.value;

  // Cek apakah rute saat ini membutuhkan autentikasi
  const isProtected = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));

  if (isProtected && !session) {
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // Lanjutkan request dengan response header keamanan tambahan
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, icons)
     */
    "/((?!_next/static|_next/image|favicon.ico|images/|icon/|uploads/).*)",
  ],
};
