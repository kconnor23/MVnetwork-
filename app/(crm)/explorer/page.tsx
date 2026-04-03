"use client"

import { CrmShell } from "@/components/crm/crm-shell"
import { ExplorerView } from "@/components/crm/explorer-view"

export default function ExplorerPage() {
  return (
    <CrmShell title="Network Explorer">
      <ExplorerView />
    </CrmShell>
  )
}
