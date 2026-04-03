import { NextResponse } from "next/server"

import { dbSearchContacts } from "@/lib/db/crm"
import { getDb } from "@/lib/db"

export async function GET(req: Request) {
  if (!getDb()) {
    return NextResponse.json(
      { partners: [], external: [], error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  const { searchParams } = new URL(req.url)
  const q = searchParams.get("q") ?? ""
  try {
    const result = await dbSearchContacts(q)
    return NextResponse.json(result)
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Search failed" },
      { status: 500 },
    )
  }
}
