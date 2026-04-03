import { resolveGeographyForCompany } from "../lib/company-geography"
import type {
  CorporatePartner,
  ExternalContact,
  PipelineEntry,
  TeamLead,
} from "../lib/types"

const sectors = [
  "Homebuilders",
  "Commercial RE",
  "Sustainability",
  "Multifamily",
  "Industrial",
  "Finance",
  "Insurance",
] as const

export const teamLeads: TeamLead[] = [
  {
    id: "tl-1",
    name: "Alexandra Cole",
    email: "a.cole@moderneventures.com",
    initials: "AC",
    specializations: ["Homebuilders"],
    pipelineCount: 0,
  },
  {
    id: "tl-2",
    name: "Jordan Blake",
    email: "j.blake@moderneventures.com",
    initials: "JB",
    specializations: ["Commercial RE"],
    pipelineCount: 0,
  },
  {
    id: "tl-3",
    name: "Morgan Ellis",
    email: "m.ellis@moderneventures.com",
    initials: "ME",
    specializations: ["Sustainability"],
    pipelineCount: 0,
  },
  {
    id: "tl-4",
    name: "Taylor Reed",
    email: "t.reed@moderneventures.com",
    initials: "TR",
    specializations: ["Multifamily"],
    pipelineCount: 0,
  },
  {
    id: "tl-5",
    name: "Casey Morgan",
    email: "c.morgan@moderneventures.com",
    initials: "CM",
    specializations: ["Industrial"],
    pipelineCount: 0,
  },
]

const partnerCompanies: {
  company: string
  sector: (typeof sectors)[number]
  people: { name: string; title: string; email: string }[]
}[] = [
  {
    company: "Lennar",
    sector: "Homebuilders",
    people: [
      {
        name: "Chris Maher",
        title: "VP Corporate Development",
        email: "c.maher@lennar.com",
      },
      {
        name: "Priya Shah",
        title: "Director, Strategic Partnerships",
        email: "p.shah@lennar.com",
      },
    ],
  },
  {
    company: "DR Horton",
    sector: "Homebuilders",
    people: [
      {
        name: "Marcus Webb",
        title: "SVP Innovation",
        email: "m.webb@drhorton.com",
      },
    ],
  },
  {
    company: "PulteGroup",
    sector: "Homebuilders",
    people: [
      {
        name: "Elena Ruiz",
        title: "Head of Corporate Ventures",
        email: "e.ruiz@pultegroup.com",
      },
    ],
  },
  {
    company: "CBRE",
    sector: "Commercial RE",
    people: [
      {
        name: "Daniel Frost",
        title: "Global Head of Capital Markets",
        email: "d.frost@cbre.com",
      },
      {
        name: "Amelia Grant",
        title: "Managing Director",
        email: "a.grant@cbre.com",
      },
      {
        name: "Noah Kim",
        title: "Director, Client Solutions",
        email: "n.kim@cbre.com",
      },
    ],
  },
  {
    company: "JLL",
    sector: "Commercial RE",
    people: [
      {
        name: "Sophie Turner",
        title: "EVP, Investor Services",
        email: "s.turner@jll.com",
      },
      {
        name: "Ethan Boyd",
        title: "Principal",
        email: "e.boyd@jll.com",
      },
    ],
  },
  {
    company: "Cushman & Wakefield",
    sector: "Commercial RE",
    people: [
      {
        name: "Laura Chen",
        title: "Head of Partnerships",
        email: "l.chen@cushwake.com",
      },
    ],
  },
  {
    company: "Greystar",
    sector: "Multifamily",
    people: [
      {
        name: "Hannah Price",
        title: "Managing Director, Investments",
        email: "h.price@greystar.com",
      },
      {
        name: "Kevin Ortiz",
        title: "VP Innovation",
        email: "k.ortiz@greystar.com",
      },
    ],
  },
  {
    company: "AvalonBay",
    sector: "Multifamily",
    people: [
      {
        name: "Michelle Park",
        title: "SVP Strategy",
        email: "m.park@avalonbay.com",
      },
    ],
  },
  {
    company: "Equity Residential",
    sector: "Multifamily",
    people: [
      {
        name: "James Liu",
        title: "Director, Corporate Development",
        email: "j.liu@equityapartments.com",
      },
    ],
  },
  {
    company: "Prologis",
    sector: "Industrial",
    people: [
      {
        name: "Victor Ramos",
        title: "Global Head of Customer Solutions",
        email: "v.ramos@prologis.com",
      },
      {
        name: "Nina Patel",
        title: "VP Strategic Accounts",
        email: "n.patel@prologis.com",
      },
    ],
  },
  {
    company: "Goodman",
    sector: "Industrial",
    people: [
      {
        name: "Oliver Stone",
        title: "Regional Director",
        email: "o.stone@goodman.com",
      },
    ],
  },
  {
    company: "Lineage Logistics",
    sector: "Industrial",
    people: [
      {
        name: "Rachel Adams",
        title: "Chief Commercial Officer",
        email: "r.adams@lineagelogistics.com",
      },
    ],
  },
  {
    company: "Brookfield Renewable",
    sector: "Sustainability",
    people: [
      {
        name: "Isaac Werner",
        title: "Head of Partnerships",
        email: "i.werner@brookfield.com",
      },
    ],
  },
  {
    company: "Invenergy",
    sector: "Sustainability",
    people: [
      {
        name: "Claire Dubois",
        title: "VP Corporate Strategy",
        email: "c.dubois@invenergy.com",
      },
    ],
  },
  {
    company: "Blackstone Real Estate",
    sector: "Finance",
    people: [
      {
        name: "William Hart",
        title: "Managing Director",
        email: "w.hart@blackstone.com",
      },
      {
        name: "Julia Navarro",
        title: "Principal",
        email: "j.navarro@blackstone.com",
      },
    ],
  },
  {
    company: "Goldman Sachs Real Estate",
    sector: "Finance",
    people: [
      {
        name: "Andrew Miles",
        title: "VP, Real Estate Investing",
        email: "a.miles@gs.com",
      },
    ],
  },
  {
    company: "State Farm",
    sector: "Insurance",
    people: [
      {
        name: "Emily Carson",
        title: "Director, Commercial Lines",
        email: "e.carson@statefarm.com",
      },
    ],
  },
  {
    company: "Travelers",
    sector: "Insurance",
    people: [
      {
        name: "Greg Powell",
        title: "Head of Real Estate Risk",
        email: "g.powell@travelers.com",
      },
    ],
  },
]

let partnerId = 0
export const corporatePartners: CorporatePartner[] = partnerCompanies.flatMap(
  (pc, ci) => {
    const leadId = teamLeads[ci % teamLeads.length]!.id
    return pc.people.map((p, pi) => {
      partnerId += 1
      const statuses = [
        "Active LP",
        "Corporate Partner",
        "Portfolio Customer",
        "Prospect",
      ] as const
      const sectorLead = teamLeads.find((t) =>
        t.specializations.includes(pc.sector),
      )
      return {
        id: `cp-${partnerId}`,
        name: p.name,
        company: pc.company,
        title: p.title,
        email: p.email,
        phone: pi === 0 ? "+1-312-555-0100" : undefined,
        sector: pc.sector,
        status: statuses[partnerId % statuses.length]!,
        assignedTeamLeadId: sectorLead?.id ?? leadId,
        notes:
          "Primary relationship owner for co-invest discussions and LP introductions.",
        dateAdded: `2024-${String((partnerId % 12) + 1).padStart(2, "0")}-15`,
        lastContact: `2025-0${(partnerId % 3) + 1}-0${(partnerId % 9) + 1}`,
      }
    })
  },
)

// Pad to 30 partners with additional synthetic entries
const extraPartnerTemplates = [
  { company: "KB Home", sector: "Homebuilders" as const },
  { company: "Meritage Homes", sector: "Homebuilders" as const },
  { company: "Colliers", sector: "Commercial RE" as const },
  { company: "Newmark", sector: "Commercial RE" as const },
  { company: "Essex Property Trust", sector: "Multifamily" as const },
  { company: "Camden Property Trust", sector: "Multifamily" as const },
  { company: "Rexford Industrial", sector: "Industrial" as const },
  { company: "STAG Industrial", sector: "Industrial" as const },
  { company: "NextEra Energy", sector: "Sustainability" as const },
  { company: "Clearway Energy", sector: "Sustainability" as const },
  { company: "KKR Real Estate", sector: "Finance" as const },
  { company: "Allianz Real Estate", sector: "Finance" as const },
]

let partnerPadIdx = 0
while (corporatePartners.length < 30) {
  const t = extraPartnerTemplates[partnerPadIdx % extraPartnerTemplates.length]!
  partnerPadIdx += 1
  partnerId += 1
  const tl =
    teamLeads.find((x) => x.specializations.includes(t.sector)) ?? teamLeads[0]!
  corporatePartners.push({
    id: `cp-${partnerId}`,
    name: `Partner Contact ${partnerId}`,
    company: t.company,
    title: "Director, Strategic Alliances",
    email: `contact${partnerId}@${t.company.toLowerCase().replace(/\s+/g, "")}.com`,
    sector: t.sector,
    status: "Prospect",
    assignedTeamLeadId: tl.id,
    notes: "Warm intro via portfolio CEO.",
    dateAdded: "2024-11-01",
    lastContact: "2025-02-18",
  })
}

const sizes: ("Enterprise" | "Mid-Market" | "SMB")[] = [
  "Enterprise",
  "Mid-Market",
  "SMB",
]

const netNewCompanies = [
  "Simon Property Group",
  "Kimco Realty",
  "Ventas",
  "Welltower",
  "Boston Properties",
  "Vornado Realty Trust",
  "SL Green Realty",
  "Host Hotels & Resorts",
  "Hilton Worldwide",
  "Hyatt Hotels",
  "Marriott International",
  "WeWork",
  "Kilroy Realty",
  "Alexandria Real Estate",
  "Digital Realty",
  "American Tower",
  "Crown Castle",
  "Extra Space Storage",
  "Public Storage",
  "Iron Mountain",
]

function sectorForCompany(name: string): (typeof sectors)[number] {
  const map: Record<string, (typeof sectors)[number]> = {
    Ventas: "Commercial RE",
    Welltower: "Commercial RE",
    "Boston Properties": "Commercial RE",
    "Vornado Realty Trust": "Commercial RE",
    "SL Green Realty": "Commercial RE",
    "Kimco Realty": "Commercial RE",
    "Simon Property Group": "Commercial RE",
    "Digital Realty": "Industrial",
    "American Tower": "Industrial",
    "Crown Castle": "Industrial",
    "Extra Space Storage": "Industrial",
    "Public Storage": "Industrial",
    "Iron Mountain": "Industrial",
    "Host Hotels & Resorts": "Multifamily",
    "Hilton Worldwide": "Multifamily",
    "Hyatt Hotels": "Multifamily",
    "Marriott International": "Multifamily",
    WeWork: "Commercial RE",
    "Kilroy Realty": "Commercial RE",
    "Alexandria Real Estate": "Commercial RE",
  }
  return map[name] ?? sectors[Math.abs(hash(name)) % sectors.length]!
}

function hash(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i)!
  return h
}

let extId = 0
const externalContactsDraft: ExternalContact[] = []

// In-network contacts mirroring partners + extras (~22 true / mix for 50 total)
corporatePartners.slice(0, 22).forEach((cp, i) => {
  extId += 1
  externalContactsDraft.push({
    id: `ec-${extId}`,
    name: cp.name,
    company: cp.company,
    title: cp.title,
    email: cp.email,
    sector: cp.sector,
    companySize: sizes[i % sizes.length]!,
    geography: resolveGeographyForCompany(cp.company),
    isInOurNetwork: true,
  })
})

const inNetExtra = [
  { company: "CBRE", name: "Samir Desai", title: "Executive Director" },
  { company: "JLL", name: "Olivia Marks", title: "Director" },
  { company: "Prologis", name: "Diego Alvarez", title: "Senior Manager" },
  { company: "Greystar", name: "Anna Becker", title: "Associate Director" },
]

inNetExtra.forEach((row) => {
  extId += 1
  const sector = partnerCompanies.find((p) => p.company === row.company)!
    .sector
  externalContactsDraft.push({
    id: `ec-${extId}`,
    name: row.name,
    company: row.company,
    title: row.title,
    email: `${row.name.split(" ")[0]!.toLowerCase()}.${row.name.split(" ")[1]!.toLowerCase()}@${row.company.toLowerCase().replace(/\s+/g, "")}.com`,
    sector,
    companySize: "Enterprise",
    geography: resolveGeographyForCompany(row.company),
    isInOurNetwork: true,
  })
})

// Net-new companies — add contacts until we reach 50 total
netNewCompanies.forEach((co, ci) => {
  if (externalContactsDraft.length >= 50) return
  const sector = sectorForCompany(co)
  const count = 2 + (ci % 2)
  for (let j = 0; j < count && externalContactsDraft.length < 50; j++) {
    extId += 1
    externalContactsDraft.push({
      id: `ec-${extId}`,
      name: `Contact ${j + 1} — ${co}`,
      title: j === 0 ? "VP Partnerships" : "Director, Business Development",
      company: co,
      email: `bd${j + 1}@${co.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`,
      sector,
      companySize: sizes[(ci + j) % sizes.length]!,
      geography: resolveGeographyForCompany(co),
      isInOurNetwork: false,
    })
  }
})

while (externalContactsDraft.length < 50) {
  extId += 1
  const co = `Atlas RE Partners ${extId}`
  externalContactsDraft.push({
    id: `ec-${extId}`,
    name: `Analyst ${extId}`,
    company: co,
    title: "Associate",
    email: `a${extId}@atlasre.example.com`,
    sector: sectors[extId % sectors.length]!,
    companySize: "Mid-Market",
    geography: resolveGeographyForCompany(co),
    isInOurNetwork: extId % 5 === 0,
  })
}

export const externalContacts: ExternalContact[] = externalContactsDraft.slice(
  0,
  50,
)

const pipelineStatuses = [
  "Researching",
  "Outreach",
  "In Conversation",
  "Converted",
  "Passed",
] as const
const priorities: ("High" | "Medium" | "Low")[] = ["High", "Medium", "Low"]

const pipelineSource = externalContacts.filter((c) => !c.isInOurNetwork)

export const pipelineEntriesSeed: PipelineEntry[] = Array.from(
  { length: 15 },
  (_, i) => {
    const contact = pipelineSource[i % pipelineSource.length]!
    const teamLeadId = teamLeads[i % teamLeads.length]!.id
    const status = pipelineStatuses[i % pipelineStatuses.length]!
    const created = new Date(2025, 0, 5 + i)
    const updated = new Date(2025, 2, 1 + (i % 14))
    return {
      id: `pe-${i + 1}`,
      contact: { ...contact, id: `${contact.id}-p${i}` },
      teamLeadId,
      status,
      priority: priorities[i % priorities.length]!,
      notes:
        i % 2 === 0
          ? "Follow up after Moderne summit; interested in pilot."
          : "Warm intro scheduled with portfolio company CEO.",
      createdAt: created.toISOString(),
      updatedAt: updated.toISOString(),
    }
  },
)

// Sync pipeline counts on team leads (in-memory before insert)
teamLeads.forEach((tl) => {
  tl.pipelineCount = pipelineEntriesSeed.filter(
    (e) => e.teamLeadId === tl.id,
  ).length
})
