import { NextResponse } from "next/server"

import {
  dbDeletePipelineEntry,
  dbUpdatePipelineEntry,
} from "@/lib/db/crm"
import { getDb } from "@/lib/db"
import type { PipelineStatus, Priority } from "@/lib/types"

type Ctx = { params: Promise<{ id: string }> }

export async function PATCH(req: Request, ctx: Ctx) {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  const { id } = await ctx.params
  try {
    const patch = (await req.json()) as Partial<{
      status: PipelineStatus
      priority: Priority
      notes: string
      teamLeadId: string
    }>
    const entry = await dbUpdatePipelineEntry(id, patch)
    return NextResponse.json({ entry })
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Update failed"
    if (msg === "NOT_FOUND") {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  if (!getDb()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured" },
      { status: 503 },
    )
  }
  const { id } = await ctx.params
  try {
    await dbDeletePipelineEntry(id)
    return NextResponse.json({ ok: true })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Delete failed" },
      { status: 500 },
    )
  }
}
