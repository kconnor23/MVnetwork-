/**
 * Normalize Thesis Driven / upstream contact payloads into a stable shape.
 * Handles common key variants and wrapped arrays ({ contacts }, { data }, etc.).
 */

export type TdEnrichedContact = {
  id: string
  name: string
  title: string
  email: string
  phone?: string
  linkedinUrl?: string
  tags: string[]
}

/** Prefer email for dedupe; fall back to linkedin / phone / id */
function dedupeKey(c: TdEnrichedContact): string {
  if (c.email) return c.email.toLowerCase()
  if (c.linkedinUrl) return c.linkedinUrl.toLowerCase()
  if (c.phone) return c.phone.replace(/\D/g, "")
  return c.id
}

function s(v: unknown): string | undefined {
  if (typeof v === "string" && v.trim()) return v.trim()
  return undefined
}

function asRecord(v: unknown): Record<string, unknown> | null {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, unknown>
  }
  return null
}

function pickString(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    const v = obj[k] ?? obj[k.toLowerCase()]
    const out = s(v)
    if (out) return out
  }
  return undefined
}

function pickTags(obj: Record<string, unknown>): string[] {
  const keys = [
    "tags",
    "skills",
    "specializations",
    "expertise",
    "categories",
    "labels",
  ] as const
  for (const k of keys) {
    const v = obj[k]
    if (Array.isArray(v)) {
      return v.filter((x): x is string => typeof x === "string" && x.trim() !== "")
    }
    const strV = s(v)
    if (strV) return strV.split(/[,;]/).map((t) => t.trim()).filter(Boolean)
  }
  return []
}

function pickLinkedin(obj: Record<string, unknown>): string | undefined {
  return pickString(obj, [
    "linkedinUrl",
    "linkedin",
    "linkedIn",
    "linkedin_url",
    "linkedInUrl",
  ])
}

function normalizeOne(raw: unknown, index: number): TdEnrichedContact | null {
  const o = asRecord(raw)
  if (!o) return null

  const name =
    pickString(o, [
      "name",
      "fullName",
      "displayName",
      "contactName",
      "personName",
    ]) ?? "Unknown"

  const title =
    pickString(o, [
      "title",
      "jobTitle",
      "role",
      "position",
      "headline",
    ]) ?? ""

  const email =
    pickString(o, ["email", "emailAddress", "workEmail", "primaryEmail"]) ?? ""

  const phone = pickString(o, ["phone", "phoneNumber", "mobile", "workPhone"])

  const linkedinUrl = pickLinkedin(o)

  if (!email && !linkedinUrl && !phone) return null

  const id =
    pickString(o, ["id", "contactId", "personId", "uuid"]) ??
    (email
      ? `td-${email.toLowerCase()}`
      : `td-${name.toLowerCase().replace(/\s+/g, "-")}-${index}`)

  return {
    id,
    name,
    title,
    email,
    phone,
    linkedinUrl,
    tags: pickTags(o),
  }
}

function extractArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload
  const o = asRecord(payload)
  if (!o) return []
  const candidates = [
    o.contacts,
    o.data,
    o.results,
    o.items,
    o.people,
    o.records,
    o.rows,
  ]
  for (const c of candidates) {
    if (Array.isArray(c)) return c
  }
  return []
}

export function normalizeTdContactsResponse(payload: unknown): TdEnrichedContact[] {
  const arr = extractArray(payload)
  const out: TdEnrichedContact[] = []
  const seen = new Set<string>()
  for (let i = 0; i < arr.length; i++) {
    const row = normalizeOne(arr[i], i)
    if (!row) continue
    const key = dedupeKey(row)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(row)
  }
  return out
}
