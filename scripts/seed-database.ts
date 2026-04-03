/**
 * Loads mock CRM data into Neon. Loads `.env.local` first, then connects.
 *
 *   npm run db:seed
 */
import { config } from "dotenv"
import { resolve } from "node:path"

config({ path: resolve(process.cwd(), ".env.local") })
config({ path: resolve(process.cwd(), ".env") })

async function main() {
  const { neon } = await import("@neondatabase/serverless")
  const {
    corporatePartners,
    externalContacts,
    pipelineEntriesSeed,
    teamLeads,
  } = await import("./seed-source")

  const url = process.env.DATABASE_URL?.trim()
  if (!url) {
    console.error("Missing DATABASE_URL (add to .env.local)")
    process.exit(1)
  }

  const sql = neon(url)

  console.log("Truncating tables…")
  await sql`TRUNCATE TABLE pipeline_entries, corporate_partners, external_contacts, team_leads CASCADE`

  console.log("Inserting team_leads…")
  for (const tl of teamLeads) {
    await sql`
      INSERT INTO team_leads (id, name, email, initials, specializations, pipeline_count)
      VALUES (
        ${tl.id},
        ${tl.name},
        ${tl.email},
        ${tl.initials},
        ${tl.specializations},
        ${tl.pipelineCount}
      )
    `
  }

  console.log("Inserting corporate_partners…")
  for (const p of corporatePartners) {
    await sql`
      INSERT INTO corporate_partners (
        id, name, company, title, email, phone, sector, status,
        assigned_team_lead_id, notes, date_added, last_contact
      )
      VALUES (
        ${p.id},
        ${p.name},
        ${p.company},
        ${p.title},
        ${p.email},
        ${p.phone ?? null},
        ${p.sector},
        ${p.status},
        ${p.assignedTeamLeadId},
        ${p.notes},
        ${p.dateAdded},
        ${p.lastContact}
      )
    `
  }

  console.log("Inserting external_contacts…")
  for (const c of externalContacts) {
    await sql`
      INSERT INTO external_contacts (
        id, name, company, title, email, sector, company_size, geography, is_in_our_network
      )
      VALUES (
        ${c.id},
        ${c.name},
        ${c.company},
        ${c.title},
        ${c.email},
        ${c.sector},
        ${c.companySize},
        ${c.geography},
        ${c.isInOurNetwork}
      )
    `
  }

  console.log("Inserting pipeline_entries…")
  for (const e of pipelineEntriesSeed) {
    const contactJson = JSON.stringify(e.contact)
    await sql`
      INSERT INTO pipeline_entries (
        id, contact, team_lead_id, status, priority, notes, created_at, updated_at
      )
      VALUES (
        ${e.id},
        ${contactJson},
        ${e.teamLeadId},
        ${e.status},
        ${e.priority},
        ${e.notes},
        ${e.createdAt},
        ${e.updatedAt}
      )
    `
  }

  const [{ count: tl }] = await sql`SELECT count(*)::int AS count FROM team_leads`
  const [{ count: cp }] =
    await sql`SELECT count(*)::int AS count FROM corporate_partners`
  const [{ count: ec }] =
    await sql`SELECT count(*)::int AS count FROM external_contacts`
  const [{ count: pe }] =
    await sql`SELECT count(*)::int AS count FROM pipeline_entries`

  console.log("Done.", {
    team_leads: tl,
    corporate_partners: cp,
    external_contacts: ec,
    pipeline_entries: pe,
  })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
