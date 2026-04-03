import { NextResponse } from "next/server"

import { isReApiConfigured } from "@/lib/re-env"

/** Whether the server has RE_API_BASE_URL set — no secrets exposed. */
export async function GET() {
  return NextResponse.json({ configured: isReApiConfigured() })
}
