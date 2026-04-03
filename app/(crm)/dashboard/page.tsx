"use client"

import { CrmShell } from "@/components/crm/crm-shell"
import { DashboardView } from "@/components/crm/dashboard-view"

export default function DashboardPage() {
  return (
    <CrmShell title="Dashboard">
      <DashboardView />
    </CrmShell>
  )
}
