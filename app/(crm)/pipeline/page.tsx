"use client"

import { CrmShell } from "@/components/crm/crm-shell"
import { PipelineView } from "@/components/crm/pipeline-view"

export default function PipelinePage() {
  return (
    <CrmShell title="My Pipeline">
      <PipelineView />
    </CrmShell>
  )
}
