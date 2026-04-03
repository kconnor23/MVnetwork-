import { normalizeExternalContactGeography } from "./company-geography"
import { isReApiConfigured } from "./re-env"
import type { CorporatePartner, ExternalContact, Sector } from "./types"

let clientConfiguredCache: boolean | null = null
let clientConfiguredPromise: Promise<boolean> | null = null

export async function isApiConfigured(): Promise<boolean> {
  if (typeof window === "undefined") {
    return isReApiConfigured()
  }
  if (clientConfiguredCache !== null) return clientConfiguredCache
  clientConfiguredPromise ??= fetch("/api/re/config", { cache: "no-store" })
    .then((r) => r.json())
    .then((d: { configured: boolean }) => {
      clientConfiguredCache = d.configured
      return d.configured
    })
    .catch(() => {
      clientConfiguredCache = false
      return false
    })
  return clientConfiguredPromise
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export async function fetchWrapper(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const isBrowser = typeof window !== "undefined"

  if (isBrowser) {
    const url = `/api/proxy?path=${encodeURIComponent(normalizedPath)}`
    const res = await fetch(url, init)
    if (!res.ok) {
      const text = await res.text().catch(() => "")
      throw new ApiError(text || res.statusText, res.status)
    }
    return res
  }

  const { getReApiBaseUrl, getReApiKey } = await import("./re-env")
  const base = getReApiBaseUrl()
  if (!base) {
    throw new ApiError("RE_API_BASE_URL is not set on the server", 400)
  }
  const key = getReApiKey()
  const url = `${base.replace(/\/$/, "")}${normalizedPath}`
  const headers = new Headers(init.headers)
  if (key) headers.set("Authorization", `Bearer ${key}`)
  const res = await fetch(url, { ...init, headers })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new ApiError(text || res.statusText, res.status)
  }
  return res
}

function normalizeContacts(contacts: ExternalContact[]): ExternalContact[] {
  return contacts.map((c) => normalizeExternalContactGeography(c))
}

function normalizeNetNewMap(
  data: Record<string, ExternalContact[]>,
): Record<Sector, ExternalContact[]> {
  const out: Record<string, ExternalContact[]> = {}
  for (const [sector, list] of Object.entries(data)) {
    out[sector] = normalizeContacts(list)
  }
  return out as Record<Sector, ExternalContact[]>
}

export async function searchContacts(
  query: string,
  sector?: Sector,
  geography?: string,
): Promise<ExternalContact[]> {
  if (!(await isApiConfigured())) {
    return []
  }
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (sector) params.set("sector", sector)
  if (geography) params.set("geography", geography)
  const res = await fetchWrapper(`/contacts/search?${params.toString()}`)
  return normalizeContacts((await res.json()) as ExternalContact[])
}

export async function getContactById(id: string): Promise<ExternalContact> {
  if (!(await isApiConfigured())) {
    throw new ApiError("External API not configured", 503)
  }
  const res = await fetchWrapper(`/contacts/${encodeURIComponent(id)}`)
  return normalizeExternalContactGeography(
    (await res.json()) as ExternalContact,
  )
}

export async function getCompaniesBySector(
  sector: Sector,
): Promise<{ company: string; contactCount: number }[]> {
  if (!(await isApiConfigured())) {
    return []
  }
  const res = await fetchWrapper(
    `/companies?sector=${encodeURIComponent(sector)}`,
  )
  return (await res.json()) as { company: string; contactCount: number }[]
}

export async function searchByCompanyName(
  name: string,
): Promise<ExternalContact[]> {
  if (!(await isApiConfigured())) {
    return []
  }
  const res = await fetchWrapper(
    `/contacts/by-company?${new URLSearchParams({ name })}`,
  )
  return normalizeContacts((await res.json()) as ExternalContact[])
}

/** Net-new from external API, or empty when API is off (use DB via /api/crm/net-new in UI). */
export async function findNetNewContacts(
  existingPartners: CorporatePartner[],
): Promise<Record<Sector, ExternalContact[]>> {
  if (!(await isApiConfigured())) {
    return {} as Record<Sector, ExternalContact[]>
  }
  const res = await fetchWrapper("/contacts/net-new", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ partnerIds: existingPartners.map((p) => p.id) }),
  })
  return normalizeNetNewMap(
    (await res.json()) as Record<string, ExternalContact[]>,
  )
}

export { findNetNewContactsGrouped } from "./net-new"

export async function testDatabaseConnection(): Promise<{
  ok: boolean
  configured: boolean
  status: number
  message: string
  latencyMs?: number
}> {
  try {
    const res = await fetch("/api/db/health", { cache: "no-store" })
    const data = (await res.json()) as {
      ok?: boolean
      configured?: boolean
      message?: string
      latencyMs?: number
      serverTime?: string | null
    }
    const ok = res.ok && Boolean(data.ok)
    const msg =
      data.message ??
      (data.serverTime
        ? `Neon time: ${data.serverTime}`
        : typeof data.latencyMs === "number"
          ? `Round-trip ${data.latencyMs}ms`
          : res.statusText)
    return {
      ok,
      configured: Boolean(data.configured),
      status: res.status,
      message: msg,
      latencyMs: data.latencyMs,
    }
  } catch (e) {
    return {
      ok: false,
      configured: false,
      status: 0,
      message: e instanceof Error ? e.message : "Request failed",
    }
  }
}

export async function testBackendConnection(): Promise<{
  ok: boolean
  status: number
  message: string
}> {
  try {
    const res = await fetch("/api/proxy?path=/health", { cache: "no-store" })
    const text = await res.text()
    return {
      ok: res.ok,
      status: res.status,
      message: text.slice(0, 200) || res.statusText,
    }
  } catch (e) {
    return {
      ok: false,
      status: 0,
      message: e instanceof Error ? e.message : "Request failed",
    }
  }
}
