import type { ReactNode } from "react"

import { Providers } from "@/components/providers"

/**
 * CRM shell routes only — keeps login/public routes out of heavy client providers
 * (avoids blank screens if CRM context or pipeline fetch misbehaves on the auth page).
 */
export default function CrmLayout({ children }: { children: ReactNode }) {
  return <Providers>{children}</Providers>
}
