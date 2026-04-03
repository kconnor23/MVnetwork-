import { NextResponse } from "next/server"

import { dbListExternalContacts } from "@/lib/db/crm"
import { getDb } from "@/lib/db"

export async function GET() {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const contacts = await dbListExternalContacts()
    return NextResponse.json({ contacts })
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Failed to load external contacts",
      },
      { status: 500 },
    )
  }
}
