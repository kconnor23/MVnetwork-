import { NextResponse } from "next/server"

import { getDb, isDatabaseConfigured } from "@/lib/db"

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        message: "DATABASE_URL is not set on the server",
      },
      { status: 503 },
    )
  }

  const sql = getDb()
  if (!sql) {
    return NextResponse.json(
      { ok: false, configured: false, message: "Database client unavailable" },
      { status: 503 },
    )
  }

  const started = Date.now()
  try {
    const rows = (await sql`SELECT 1 AS ok, now() AS server_time`) as {
      ok: number
      server_time: string
    }[]
    const row = rows[0]
    return NextResponse.json({
      ok: true,
      configured: true,
      latencyMs: Date.now() - started,
      serverTime: row?.server_time ?? null,
    })
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        message: e instanceof Error ? e.message : "Query failed",
      },
      { status: 502 },
    )
  }
}
