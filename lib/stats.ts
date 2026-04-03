import type { CorporatePartner, ExternalContact, Sector } from "./types"

const SECTORS: Sector[] = [
  "Homebuilders",
  "Commercial RE",
  "Sustainability",
  "Multifamily",
  "Industrial",
  "Finance",
  "Insurance",
]

export function countPartnersInNetworkBySector(
  partners: CorporatePartner[],
): Record<Sector, number> {
  const m = Object.fromEntries(SECTORS.map((s) => [s, 0])) as Record<
    Sector,
    number
  >
  for (const p of partners) m[p.sector] += 1
  return m
}

export function countDbContactsBySector(
  contacts: ExternalContact[],
): Record<Sector, number> {
  const m = Object.fromEntries(SECTORS.map((s) => [s, 0])) as Record<
    Sector,
    number
  >
  for (const c of contacts) m[c.sector] += 1
  return m
}

export function countCompaniesInSector(contacts: ExternalContact[], s: Sector) {
  const set = new Set<string>()
  for (const c of contacts) {
    if (c.sector === s) set.add(c.company)
  }
  return set.size
}

export function countOurCompaniesInSector(
  partners: CorporatePartner[],
  contacts: ExternalContact[],
  s: Sector,
) {
  const ours = new Set<string>()
  for (const p of partners) {
    if (p.sector === s) ours.add(p.company)
  }
  for (const c of contacts) {
    if (c.sector === s && c.isInOurNetwork) ours.add(c.company)
  }
  return ours.size
}

export function gapAnalysisRows(
  partners: CorporatePartner[],
  contacts: ExternalContact[],
) {
  return SECTORS.map((sector) => {
    const inOur = countOurCompaniesInSector(partners, contacts, sector)
    const totalCos = countCompaniesInSector(contacts, sector)
    const gap = Math.max(0, totalCos - inOur)
    const ourContacts = contacts.filter(
      (c) => c.sector === sector && c.isInOurNetwork,
    ).length
    const totalContacts = contacts.filter((c) => c.sector === sector).length
    return {
      sector,
      inOurCompanies: inOur,
      totalCompanies: totalCos,
      gapCompanies: gap,
      ourContacts,
      totalContacts,
    }
  }).sort((a, b) => b.gapCompanies - a.gapCompanies)
}
