import { NextResponse } from "next/server"

import { dbListTeamLeads } from "@/lib/db/crm"
import { getDb } from "@/lib/db"

export async function GET() {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const leads = await dbListTeamLeads()
    return NextResponse.json({ leads })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to load team leads" },
      { status: 500 },
    )
  }
}
