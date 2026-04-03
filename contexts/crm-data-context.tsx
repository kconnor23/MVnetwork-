"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { defaultTeamLeadId, findTeamLead } from "@/lib/team-helpers"
import type { CurrentUser, TeamLead } from "@/lib/types"

type CrmDataContextValue = {
  user: CurrentUser | null
  teamLeads: TeamLead[] | null
  loading: boolean
  error: string | null
  refetch: () => void
  defaultTeamLeadId: () => string
  findTeamLead: (id: string) => TeamLead | undefined
}

const CrmDataContext = createContext<CrmDataContextValue | null>(null)

export function CrmDataProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [teamLeads, setTeamLeads] = useState<TeamLead[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const meRes = await fetch("/api/crm/me", { cache: "no-store" })
      if (!meRes.ok) throw new Error("Failed to load profile")
      const me = (await meRes.json()) as { user: CurrentUser }
      setUser(me.user)

      const tlRes = await fetch("/api/crm/team-leads", { cache: "no-store" })
      if (tlRes.ok) {
        const tl = (await tlRes.json()) as { leads: TeamLead[] }
        setTeamLeads(tl.leads)
      } else {
        setTeamLeads([])
        if (tlRes.status === 503) {
          setError(
            "Database not configured — set DATABASE_URL, run db/schema.sql, then npm run db:seed",
          )
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load CRM data")
      setUser(null)
      setTeamLeads(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const pickDefaultLead = useCallback(() => {
    if (!user || !teamLeads?.length) return ""
    return defaultTeamLeadId(user.specializationSectors, teamLeads)
  }, [user, teamLeads])

  const find = useCallback(
    (id: string) => findTeamLead(teamLeads ?? [], id),
    [teamLeads],
  )

  const value = useMemo(
    () => ({
      user,
      teamLeads,
      loading,
      error,
      refetch: load,
      defaultTeamLeadId: pickDefaultLead,
      findTeamLead: find,
    }),
    [user, teamLeads, loading, error, load, pickDefaultLead, find],
  )

  return (
    <CrmDataContext.Provider value={value}>{children}</CrmDataContext.Provider>
  )
}

export function useCrmData() {
  const ctx = useContext(CrmDataContext)
  if (!ctx) throw new Error("useCrmData must be used within CrmDataProvider")
  return ctx
}
