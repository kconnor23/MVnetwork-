export type Sector =
  | "Homebuilders"
  | "Commercial RE"
  | "Sustainability"
  | "Multifamily"
  | "Industrial"
  | "Finance"
  | "Insurance"

export type PartnerStatus =
  | "Active LP"
  | "Corporate Partner"
  | "Portfolio Customer"
  | "Prospect"

export type PipelineStatus =
  | "Researching"
  | "Outreach"
  | "In Conversation"
  | "Converted"
  | "Passed"

export type Priority = "High" | "Medium" | "Low"

export interface CorporatePartner {
  id: string
  name: string
  company: string
  title: string
  email: string
  phone?: string
  sector: Sector
  status: PartnerStatus
  assignedTeamLeadId: string
  notes: string
  dateAdded: string
  lastContact: string
}

export interface ExternalContact {
  id: string
  name: string
  company: string
  title: string
  email: string
  sector: Sector
  companySize: "Enterprise" | "Mid-Market" | "SMB"
  geography: string
  isInOurNetwork: boolean
}

export interface TeamLead {
  id: string
  name: string
  email: string
  initials: string
  specializations: Sector[]
  pipelineCount: number
}

export interface PipelineEntry {
  id: string
  contact: ExternalContact
  teamLeadId: string
  status: PipelineStatus
  priority: Priority
  notes: string
  createdAt: string
  updatedAt: string
}

export interface CurrentUser {
  id: string
  name: string
  email: string
  role: "Analyst" | "Manager" | "Admin"
  avatarUrl?: string
  specializationSectors: Sector[]
}
