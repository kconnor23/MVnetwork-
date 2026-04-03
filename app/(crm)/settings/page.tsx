"use client"

import dynamic from "next/dynamic"
import { CrmShell } from "@/components/crm/crm-shell"

const SettingsView = dynamic(
  () =>
    import("@/components/crm/settings-view").then((m) => ({
      default: m.SettingsView,
    })),
  { ssr: false, loading: () => null },
)

export default function SettingsPage() {
  return (
    <CrmShell title="Settings">
      <SettingsView />
    </CrmShell>
  )
}
