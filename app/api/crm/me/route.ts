import { NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/current-user"

export async function GET() {
  return NextResponse.json({ user: getCurrentUser() })
}
