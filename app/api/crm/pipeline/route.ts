import { NextResponse } from "next/server"

import {
  dbInsertPipelineEntry,
  dbListPipelineEntries,
} from "@/lib/db/crm"
import { getDb } from "@/lib/db"
import type { ExternalContact } from "@/lib/types"

export async function GET() {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const entries = await dbListPipelineEntries()
    return NextResponse.json({ entries })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to load pipeline" },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  try {
    const body = (await req.json()) as {
      contact: ExternalContact
      teamLeadId: string
    }
    if (!body.contact || !body.teamLeadId?.trim()) {
      return NextResponse.json(
        { error: "contact and teamLeadId required" },
        { status: 400 },
      )
    }
    const entry = await dbInsertPipelineEntry({
      contact: body.contact,
      teamLeadId: body.teamLeadId.trim(),
    })
    return NextResponse.json({ entry })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create entry" },
      { status: 500 },
    )
  }
}
