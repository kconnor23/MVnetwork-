import { NextResponse } from "next/server"

import { normalizeTdContactsResponse } from "@/lib/td-contacts"
import { getTdByCompanyPath, getTdCompanyQueryParam } from "@/lib/td-env"
import { getReApiBaseUrl, getReApiKey } from "@/lib/re-env"

export async function GET(req: Request) {
  const base = getReApiBaseUrl()
  if (!base) {
    return NextResponse.json(
      {
        configured: false,
        contacts: [],
        error: "RE_API_BASE_URL is not set",
      },
      { status: 200 },
    )
  }

  const { searchParams } = new URL(req.url)
  const company = searchParams.get("company")?.trim()
  if (!company) {
    return NextResponse.json(
      { configured: true, contacts: [], error: "Missing company query" },
      { status: 400 },
    )
  }

  const path = getTdByCompanyPath()
  const param = getTdCompanyQueryParam()
  const qs = new URLSearchParams({ [param]: company })
  const url = `${base.replace(/\/$/, "")}${path}?${qs.toString()}`

  const headers = new Headers()
  const key = getReApiKey()
  if (key) headers.set("Authorization", `Bearer ${key}`)

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers,
      cache: "no-store",
    })
    const text = await upstream.text()
    if (!upstream.ok) {
      return NextResponse.json(
        {
          configured: true,
          contacts: [],
          error: `Upstream ${upstream.status}: ${text.slice(0, 200)}`,
        },
        { status: 200 },
      )
    }
    let json: unknown
    try {
      json = JSON.parse(text) as unknown
    } catch {
      return NextResponse.json(
        {
          configured: true,
          contacts: [],
          error: "Upstream returned non-JSON",
        },
        { status: 200 },
      )
    }
    const contacts = normalizeTdContactsResponse(json)
    return NextResponse.json({ configured: true, contacts })
  } catch (e) {
    return NextResponse.json(
      {
        configured: true,
        contacts: [],
        error: e instanceof Error ? e.message : "Request failed",
      },
      { status: 200 },
    )
  }
}
