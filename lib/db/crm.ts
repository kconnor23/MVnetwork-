import "server-only"

import { randomUUID } from "node:crypto"

import { normalizeExternalContactGeography } from "@/lib/company-geography"
import { getDb } from "@/lib/db"
import type {
  CorporatePartner,
  ExternalContact,
  PartnerStatus,
  PipelineEntry,
  PipelineStatus,
  Priority,
  Sector,
  TeamLead,
} from "@/lib/types"

type TeamLeadRow = {
  id: string
  name: string
  email: string
  initials: string
  specializations: string[]
  pipeline_count: number
}

type PartnerRow = {
  id: string
  name: string
  company: string
  title: string
  email: string
  phone: string | null
  sector: string
  status: string
  assigned_team_lead_id: string
  notes: string
  date_added: string
  last_contact: string
}

type ExternalRow = {
  id: string
  name: string
  company: string
  title: string
  email: string
  sector: string
  company_size: string
  geography: string
  is_in_our_network: boolean
}

type PipelineRow = {
  id: string
  contact: string
  team_lead_id: string
  status: string
  priority: string
  notes: string
  created_at: string
  updated_at: string
}

function mapTeamLead(r: TeamLeadRow): TeamLead {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    initials: r.initials,
    specializations: r.specializations as Sector[],
    pipelineCount: Number(r.pipeline_count),
  }
}

function mapPartner(r: PartnerRow): CorporatePartner {
  return {
    id: r.id,
    name: r.name,
    company: r.company,
    title: r.title,
    email: r.email,
    phone: r.phone ?? undefined,
    sector: r.sector as Sector,
    status: r.status as PartnerStatus,
    assignedTeamLeadId: r.assigned_team_lead_id,
    notes: r.notes,
    dateAdded:
      typeof r.date_added === "string"
        ? r.date_added.slice(0, 10)
        : String(r.date_added),
    lastContact: r.last_contact,
  }
}

function mapExternal(r: ExternalRow): ExternalContact {
  return {
    id: r.id,
    name: r.name,
    company: r.company,
    title: r.title,
    email: r.email,
    sector: r.sector as Sector,
    companySize: r.company_size as ExternalContact["companySize"],
    geography: r.geography,
    isInOurNetwork: r.is_in_our_network,
  }
}

function mapPipeline(r: PipelineRow): PipelineEntry {
  const raw = JSON.parse(r.contact) as ExternalContact
  const contact = normalizeExternalContactGeography(raw)
  return {
    id: r.id,
    contact,
    teamLeadId: r.team_lead_id,
    status: r.status as PipelineStatus,
    priority: r.priority as Priority,
    notes: r.notes,
    createdAt:
      typeof r.created_at === "string"
        ? r.created_at
        : new Date(r.created_at as unknown as Date).toISOString(),
    updatedAt:
      typeof r.updated_at === "string"
        ? r.updated_at
        : new Date(r.updated_at as unknown as Date).toISOString(),
  }
}

export async function dbListTeamLeads(): Promise<TeamLead[]> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const rows = await sql`
    SELECT tl.id, tl.name, tl.email, tl.initials, tl.specializations,
      COALESCE((
        SELECT COUNT(*)::int FROM pipeline_entries pe
        WHERE pe.team_lead_id = tl.id
      ), 0) AS pipeline_count
    FROM team_leads tl
    ORDER BY tl.name
  `
  return (rows as TeamLeadRow[]).map(mapTeamLead)
}

export async function dbListCorporatePartners(): Promise<CorporatePartner[]> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const rows = await sql`
    SELECT * FROM corporate_partners ORDER BY company, name
  `
  return (rows as PartnerRow[]).map(mapPartner)
}

export async function dbListExternalContacts(): Promise<ExternalContact[]> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const rows = await sql`
    SELECT * FROM external_contacts ORDER BY company, name
  `
  return (rows as ExternalRow[]).map(mapExternal)
}

export async function dbListPipelineEntries(): Promise<PipelineEntry[]> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const rows = await sql`
    SELECT * FROM pipeline_entries ORDER BY updated_at DESC
  `
  return (rows as PipelineRow[]).map(mapPipeline)
}

export async function dbInsertPipelineEntry(input: {
  contact: ExternalContact
  teamLeadId: string
  status?: PipelineStatus
  priority?: Priority
  notes?: string
}): Promise<PipelineEntry> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const id = `pe-${randomUUID()}`
  const now = new Date().toISOString()
  const status = input.status ?? "Researching"
  const priority = input.priority ?? "Medium"
  const notes = input.notes ?? ""
  const contactJson = JSON.stringify(
    normalizeExternalContactGeography({
      ...input.contact,
      id: input.contact.id,
    }),
  )

  await sql`
    INSERT INTO pipeline_entries (
      id, contact, team_lead_id, status, priority, notes, created_at, updated_at
    )
    VALUES (
      ${id},
      ${contactJson},
      ${input.teamLeadId},
      ${status},
      ${priority},
      ${notes},
      ${now},
      ${now}
    )
  `

  const inserted = await sql`
    SELECT * FROM pipeline_entries WHERE id = ${id}
  `
  const row = (inserted as PipelineRow[])[0]
  if (!row) throw new Error("INSERT_FAILED")
  return mapPipeline(row)
}

export async function dbUpdatePipelineEntry(
  id: string,
  patch: Partial<{
    status: PipelineStatus
    priority: Priority
    notes: string
    teamLeadId: string
  }>,
): Promise<PipelineEntry> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")

  const found = await sql`
    SELECT * FROM pipeline_entries WHERE id = ${id}
  `
  const existing = (found as PipelineRow[])[0]
  if (!existing) throw new Error("NOT_FOUND")

  const row = existing
  const nextStatus = patch.status ?? (row.status as PipelineStatus)
  const nextPriority = patch.priority ?? (row.priority as Priority)
  const nextNotes = patch.notes !== undefined ? patch.notes : row.notes
  const nextLead = patch.teamLeadId ?? row.team_lead_id
  const updatedAt = new Date().toISOString()

  await sql`
    UPDATE pipeline_entries
    SET
      status = ${nextStatus},
      priority = ${nextPriority},
      notes = ${nextNotes},
      team_lead_id = ${nextLead},
      updated_at = ${updatedAt}
    WHERE id = ${id}
  `

  const refreshed = await sql`
    SELECT * FROM pipeline_entries WHERE id = ${id}
  `
  const updated = (refreshed as PipelineRow[])[0]
  if (!updated) throw new Error("NOT_FOUND")
  return mapPipeline(updated)
}

export async function dbDeletePipelineEntry(id: string): Promise<void> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  await sql`DELETE FROM pipeline_entries WHERE id = ${id}`
}

export async function dbSearchContacts(query: string): Promise<{
  partners: CorporatePartner[]
  external: ExternalContact[]
}> {
  const sql = getDb()
  if (!sql) throw new Error("DATABASE_URL is not set")
  const q = `%${query.trim()}%`
  if (!query.trim()) {
    return { partners: [], external: [] }
  }

  const partners = await sql`
    SELECT * FROM corporate_partners
    WHERE name ILIKE ${q}
       OR company ILIKE ${q}
       OR email ILIKE ${q}
    ORDER BY company
    LIMIT 20
  `
  const external = await sql`
    SELECT * FROM external_contacts
    WHERE name ILIKE ${q}
       OR company ILIKE ${q}
       OR email ILIKE ${q}
    ORDER BY company
    LIMIT 20
  `

  return {
    partners: (partners as PartnerRow[]).map(mapPartner),
    external: (external as ExternalRow[]).map(mapExternal),
  }
}
