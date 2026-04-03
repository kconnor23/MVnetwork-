"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { toast } from "sonner"
import type { ExternalContact, PipelineEntry } from "@/lib/types"

type PipelineContextValue = {
  entries: PipelineEntry[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  addFromContact: (
    contact: ExternalContact,
    teamLeadId: string,
  ) => Promise<PipelineEntry | null>
  updateEntry: (
    id: string,
    patch: Partial<
      Pick<PipelineEntry, "status" | "priority" | "notes" | "teamLeadId">
    >,
  ) => Promise<void>
  removeEntry: (id: string) => Promise<void>
}

const PipelineContext = createContext<PipelineContextValue | null>(null)

export function PipelineProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<PipelineEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/crm/pipeline", { cache: "no-store" })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error ?? "Could not load pipeline")
      }
      const data = (await res.json()) as { entries: PipelineEntry[] }
      setEntries(data.entries)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Pipeline load failed")
      setEntries([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const addFromContact = useCallback(
    async (contact: ExternalContact, teamLeadId: string) => {
      try {
        const res = await fetch("/api/crm/pipeline", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contact, teamLeadId }),
        })
        if (!res.ok) {
          const j = await res.json().catch(() => ({}))
          throw new Error(j.error ?? "Add failed")
        }
        const data = (await res.json()) as { entry: PipelineEntry }
        setEntries((prev) => [data.entry, ...prev])
        toast.success("Added to pipeline", {
          description: `${contact.name} at ${contact.company}`,
        })
        return data.entry
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Add failed")
        return null
      }
    },
    [],
  )

  const updateEntry = useCallback(
    async (
      id: string,
      patch: Partial<
        Pick<PipelineEntry, "status" | "priority" | "notes" | "teamLeadId">
      >,
    ) => {
      const res = await fetch(`/api/crm/pipeline/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: patch.status,
          priority: patch.priority,
          notes: patch.notes,
          teamLeadId: patch.teamLeadId,
        }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        toast.error(j.error ?? "Update failed")
        return
      }
      const data = (await res.json()) as { entry: PipelineEntry }
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? data.entry : e)),
      )
      toast.success("Pipeline updated")
    },
    [],
  )

  const removeEntry = useCallback(async (id: string) => {
    const res = await fetch(`/api/crm/pipeline/${encodeURIComponent(id)}`, {
      method: "DELETE",
    })
    if (!res.ok) {
      toast.error("Remove failed")
      return
    }
    setEntries((prev) => prev.filter((e) => e.id !== id))
    toast.message("Removed from pipeline")
  }, [])

  const value = useMemo(
    () => ({
      entries,
      loading,
      error,
      refresh,
      addFromContact,
      updateEntry,
      removeEntry,
    }),
    [entries, loading, error, refresh, addFromContact, updateEntry, removeEntry],
  )

  return (
    <PipelineContext.Provider value={value}>{children}</PipelineContext.Provider>
  )
}

export function usePipeline() {
  const ctx = useContext(PipelineContext)
  if (!ctx) throw new Error("usePipeline must be used within PipelineProvider")
  return ctx
}
