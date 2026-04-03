import type { CorporatePartner, ExternalContact, Sector } from "./types"

/** Contacts not in the partner network, grouped by sector (uses live partner + contact rows). */
export function findNetNewContactsGrouped(
  partners: CorporatePartner[],
  externals: ExternalContact[],
): Record<Sector, ExternalContact[]> {
  const companies = new Set(
    partners.map((p) => p.company.trim().toLowerCase()),
  )
  const emails = new Set(partners.map((p) => p.email.trim().toLowerCase()))
  const out: Partial<Record<Sector, ExternalContact[]>> = {}
  for (const c of externals) {
    if (c.isInOurNetwork) continue
    if (companies.has(c.company.trim().toLowerCase())) continue
    if (emails.has(c.email.trim().toLowerCase())) continue
    if (!out[c.sector]) out[c.sector] = []
    out[c.sector]!.push(c)
  }
  return out as Record<Sector, ExternalContact[]>
}
