import type { Sector, TeamLead } from "./types"

export function findTeamLead(
  leads: TeamLead[],
  id: string,
): TeamLead | undefined {
  return leads.find((t) => t.id === id)
}

export function defaultTeamLeadId(
  userSpecializations: Sector[],
  leads: TeamLead[],
): string {
  if (leads.length === 0) return ""
  return (
    leads.find((t) =>
      t.specializations.some((s) => userSpecializations.includes(s)),
    )?.id ?? leads[0]!.id
  )
}
