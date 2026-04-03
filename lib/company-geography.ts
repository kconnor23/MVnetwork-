/**
 * Maps known public / mock company names to a primary geography (HQ or main market).
 * Used so mock data and API payloads don’t show absurd pairings (e.g. Boston REIT → Japan).
 */

function normCompany(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ")
}

/** Lowercase company name → display geography */
const HEADQUARTERS: Record<string, string> = {
  // Net-new / explorer mock companies (US-listed REITs & peers)
  "simon property group": "United States",
  "kimco realty": "United States",
  ventas: "United States",
  welltower: "United States",
  "boston properties": "United States",
  "vornado realty trust": "United States",
  "sl green realty": "United States",
  "host hotels & resorts": "United States",
  "hilton worldwide": "United States",
  "hyatt hotels": "United States",
  "marriott international": "United States",
  wework: "United States",
  "kilroy realty": "United States",
  "alexandria real estate": "United States",
  "digital realty": "United States",
  "american tower": "United States",
  "crown castle": "United States",
  "extra space storage": "United States",
  "public storage": "United States",
  "iron mountain": "United States",

  // Partner / corporate mock companies
  lennar: "United States",
  "dr horton": "United States",
  pultegroup: "United States",
  cbre: "United States",
  jll: "United States",
  "cushman & wakefield": "United Kingdom",
  greystar: "United States",
  avalonbay: "United States",
  "equity residential": "United States",
  prologis: "United States",
  goodman: "Australia",
  "lineage logistics": "United States",
  "brookfield renewable": "Canada",
  invenergy: "United States",
  "blackstone real estate": "United States",
  "goldman sachs real estate": "United States",
  "state farm": "United States",
  travelers: "United States",

  "kb home": "United States",
  "meritage homes": "United States",
  colliers: "United States",
  newmark: "United States",
  "essex property trust": "United States",
  "camden property trust": "United States",
  "rexford industrial": "United States",
  "stag industrial": "United States",
  "nextera energy": "United States",
  "clearway energy": "United States",
  "kkr real estate": "United States",
  "allianz real estate": "Germany",
}

/**
 * Returns a sensible geography for a company. Known firms use curated HQs;
 * otherwise keeps API/mock `reported` if non-empty, else United States (CRM default).
 */
export function resolveGeographyForCompany(
  company: string,
  reported?: string | null,
): string {
  const key = normCompany(company)
  const hit = HEADQUARTERS[key]
  if (hit) return hit

  const r = reported?.trim()
  if (r) return r

  return "United States"
}

export function normalizeExternalContactGeography<T extends { company: string; geography: string }>(
  row: T,
): T {
  return {
    ...row,
    geography: resolveGeographyForCompany(row.company, row.geography),
  }
}
