import { NextResponse } from "next/server"

const AUTH_COOKIE = "mv_crm_auth"

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string
    password?: string
  }
  const email = (body.email ?? "").trim().toLowerCase()
  const password = body.password ?? ""

  const allowedEmail = (process.env.CRM_LOGIN_EMAIL ?? process.env.CRM_USER_EMAIL ?? "")
    .trim()
    .toLowerCase()
  const allowedPassword = (process.env.CRM_LOGIN_PASSWORD ?? "").trim()

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 },
    )
  }

  const emailOk = allowedEmail ? email === allowedEmail : true
  const passwordOk = allowedPassword ? password === allowedPassword : true

  if (!emailOk || !passwordOk) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set(AUTH_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  })
  return res
}
