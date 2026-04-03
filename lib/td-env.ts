import "server-only"

/**
 * Path appended to RE_API_BASE_URL for company-scoped contact enrichment (GET).
 * Query param name is RE_TD_COMPANY_QUERY_PARAM (default `name`).
 */
export function getTdByCompanyPath(): string {
  const p = process.env.RE_TD_BY_COMPANY_PATH?.trim()
  if (!p) return "/contacts/by-company"
  return p.startsWith("/") ? p : `/${p}`
}

export function getTdCompanyQueryParam(): string {
  const q = process.env.RE_TD_COMPANY_QUERY_PARAM?.trim()
  return q || "name"
}
