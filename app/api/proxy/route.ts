import { NextResponse } from "next/server"

import { getReApiBaseUrl, getReApiKey } from "@/lib/re-env"

export async function GET(req: Request) {
  return forward(req, "GET")
}

export async function POST(req: Request) {
  return forward(req, "POST")
}

async function forward(req: Request, method: string) {
  const { searchParams } = new URL(req.url)
  const path = searchParams.get("path") ?? "/health"

  const base = getReApiBaseUrl()
  const apiKey = getReApiKey()

  if (!base) {
    return NextResponse.json(
      {
        error: "RE_API_BASE_URL is not set on the server",
        hint: "Add RE_API_BASE_URL (and optionally RE_API_KEY) to your environment — not NEXT_PUBLIC_*.",
      },
      { status: 503 },
    )
  }

  const normalizedBase = base.replace(/\/$/, "")
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const target = `${normalizedBase}${normalizedPath}`

  const headers = new Headers()
  if (apiKey) headers.set("Authorization", `Bearer ${apiKey}`)
  const contentType = req.headers.get("content-type")
  if (contentType) headers.set("Content-Type", contentType)

  let body: string | undefined
  if (method === "POST") {
    body = await req.text()
  }

  try {
    const upstream = await fetch(target, { method, headers, body })
    const text = await upstream.text()
    const resHeaders = new Headers()
    const ct = upstream.headers.get("content-type")
    if (ct) resHeaders.set("content-type", ct)
    return new NextResponse(text, {
      status: upstream.status,
      headers: resHeaders,
    })
  } catch (e) {
    return NextResponse.json(
      {
        error: "Upstream request failed",
        message: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 502 },
    )
  }
}
