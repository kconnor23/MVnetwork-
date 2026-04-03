import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const AUTH_COOKIE = "mv_crm_auth"

const PROTECTED_PATHS = [
  "/dashboard",
  "/pipeline",
  "/explorer",
  "/team",
  "/settings",
]

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isAuthed = req.cookies.get(AUTH_COOKIE)?.value === "1"
  const isProtected = PROTECTED_PATHS.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  )

  if (pathname === "/login" && isAuthed) {
    return NextResponse.redirect(new URL("/dashboard", req.url))
  }

  if (isProtected && !isAuthed) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/dashboard/:path*",
    "/pipeline/:path*",
    "/explorer/:path*",
    "/team/:path*",
    "/settings/:path*",
  ],
}
