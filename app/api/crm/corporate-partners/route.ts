import { NextResponse } from "next/server"

import { dbListCorporatePartners } from "@/lib/db/crm"
import { getDb } from "@/lib/db"

export async function GET() {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const partners = await dbListCorporatePartners()
    return NextResponse.json({ partners })
  } catch (e) {
    return NextResponse.json(
      {
        error: e instanceof Error ? e.message : "Failed to load corporate partners",
      },
      { status: 500 },
    )
  }
}
