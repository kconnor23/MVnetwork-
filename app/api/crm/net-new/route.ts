import { NextResponse } from "next/server"

import { dbListCorporatePartners, dbListExternalContacts } from "@/lib/db/crm"
import { getDb } from "@/lib/db"
import { findNetNewContactsGrouped } from "@/lib/net-new"

export async function GET() {
  if (!getDb()) {
    return NextResponse.json(
      { grouped: {}, error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const [partners, externals] = await Promise.all([
      dbListCorporatePartners(),
      dbListExternalContacts(),
    ])
    const grouped = findNetNewContactsGrouped(partners, externals)
    return NextResponse.json({ grouped })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 500 },
    )
  }
}
