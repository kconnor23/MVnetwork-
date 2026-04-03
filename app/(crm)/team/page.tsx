"use client"

import { Suspense } from "react"
import { CrmShell } from "@/components/crm/crm-shell"
import { TeamView } from "@/components/crm/team-view"

function TeamFallback() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded bg-[#131D2E]" />
      <div className="h-64 rounded-xl bg-[#0F1623]" />
    </div>
  )
}

export default function TeamPage() {
  return (
    <CrmShell title="Team View">
      <Suspense fallback={<TeamFallback />}>
        <TeamView />
      </Suspense>
    </CrmShell>
  )
}
