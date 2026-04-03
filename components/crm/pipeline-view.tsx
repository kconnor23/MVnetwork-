"use client"

import { useEffect, useMemo, useState } from "react"
import { Search } from "lucide-react"
import { useCrmData } from "@/contexts/crm-data-context"
import { usePipeline } from "@/contexts/pipeline-context"
import { PipelineDrawer } from "@/components/crm/pipeline-drawer"
import { PipelineKanban } from "@/components/crm/pipeline-kanban"
import { PipelineTable } from "@/components/crm/pipeline-table"
import { SectorTag } from "@/components/crm/sector-tag"
import type {
  ExternalContact,
  PipelineEntry,
  PipelineStatus,
  Priority,
  Sector,
} from "@/lib/types"

const SECTORS: Sector[] = [
  "Homebuilders",
  "Commercial RE",
  "Sustainability",
  "Multifamily",
  "Industrial",
  "Finance",
  "Insurance",
]

const STATUSES: PipelineStatus[] = [
  "Researching",
  "Outreach",
  "In Conversation",
  "Converted",
  "Passed",
]

const PRIORITIES: Priority[] = ["High", "Medium", "Low"]

function PipelineSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-10 w-64 rounded bg-[#131D2E]" />
      <div className="h-12 rounded-lg bg-[#131D2E]" />
      <div className="grid grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-96 rounded-xl border border-[#1A2640] bg-[#0F1623]"
          />
        ))}
      </div>
    </div>
  )
}

export function PipelineView() {
  const { defaultTeamLeadId } = useCrmData()
  const { entries, loading: pipeLoading, updateEntry, removeEntry, addFromContact } =
    usePipeline()
  const [externals, setExternals] = useState<ExternalContact[]>([])
  const [extLoading, setExtLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetch("/api/crm/external-contacts", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { contacts: [] }))
      .then((d: { contacts?: ExternalContact[] }) => {
        if (!cancelled) setExternals(d.contacts ?? [])
      })
      .catch(() => {
        if (!cancelled) setExternals([])
      })
      .finally(() => {
        if (!cancelled) setExtLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])
  const [view, setView] = useState<"kanban" | "table">("kanban")
  const [sector, setSector] = useState<Sector | "All">("All")
  const [status, setStatus] = useState<PipelineStatus | "All">("All")
  const [priority, setPriority] = useState<Priority | "All">("All")
  const [search, setSearch] = useState("")
  const [drawerEntry, setDrawerEntry] = useState<PipelineEntry | null>(null)
  const [suggestQ, setSuggestQ] = useState("")

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return entries.filter((e) => {
      if (sector !== "All" && e.contact.sector !== sector) return false
      if (status !== "All" && e.status !== status) return false
      if (priority !== "All" && e.priority !== priority) return false
      if (q) {
        const blob = `${e.contact.name} ${e.contact.company} ${e.contact.email}`.toLowerCase()
        if (!blob.includes(q)) return false
      }
      return true
    })
  }, [entries, sector, status, priority, search])

  const notInNetwork = useMemo(
    () => externals.filter((c) => !c.isInOurNetwork),
    [externals],
  )

  const autoSuggestions = useMemo(
    () => notInNetwork.slice(0, 12),
    [notInNetwork],
  )

  const searchSuggestions = useMemo(() => {
    const q = suggestQ.trim().toLowerCase()
    if (!q) return null

    const matches = notInNetwork.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q),
    )
    const anchorCompany = matches[0]?.company
    const anchorSector = matches[0]?.sector

    const othersAtCompany = anchorCompany
      ? notInNetwork.filter(
          (c) =>
            c.company.toLowerCase() === anchorCompany.toLowerCase() &&
            !matches.some((m) => m.id === c.id),
        )
      : []

    const similarSector =
      anchorSector != null
        ? notInNetwork.filter(
            (c) =>
              c.sector === anchorSector &&
              c.company.toLowerCase() !==
                (anchorCompany ?? "").toLowerCase(),
          )
        : []

    return { matches, othersAtCompany, similarSector }
  }, [suggestQ, notInNetwork])

  function addContact(c: ExternalContact) {
    const tl = defaultTeamLeadId()
    if (!tl) return
    void addFromContact(c, tl)
  }

  const ready = !pipeLoading && !extLoading
  if (!ready) return <PipelineSkeleton />

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="sr-only">My Pipeline</h1>
          <p className="text-sm text-[#8A99B3]">
            Track outreach and conversions across your book.
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-[#1A2640] bg-[#131D2E] p-1">
          <button
            type="button"
            onClick={() => setView("kanban")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              view === "kanban"
                ? "bg-[#1B4FD8] text-white"
                : "text-[#8A99B3] hover:text-white"
            }`}
          >
            Kanban
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium ${
              view === "table"
                ? "bg-[#1B4FD8] text-white"
                : "text-[#8A99B3] hover:text-white"
            }`}
          >
            Table
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <select
          value={sector}
          onChange={(e) => setSector(e.target.value as Sector | "All")}
          className="rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
        >
          <option value="All">All sectors</option>
          {SECTORS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) =>
            setStatus(e.target.value as PipelineStatus | "All")
          }
          className="rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority | "All")}
          className="rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
        >
          <option value="All">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A99B3]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contact or company…"
            className="w-full rounded-lg border border-[#1A2640] bg-[#131D2E] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#8A99B3] outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
          />
        </div>
      </div>

      {view === "kanban" ? (
        <PipelineKanban
          entries={filtered}
          onStatusChange={(id, st) => void updateEntry(id, { status: st })}
          onOpen={setDrawerEntry}
        />
      ) : (
        <PipelineTable
          entries={filtered}
          onEdit={setDrawerEntry}
          onRemove={(id) => void removeEntry(id)}
        />
      )}

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-white">
            Expand Your Pipeline — Suggested Contacts Not In Network
          </h3>
          <p className="mt-1 text-xs text-[#8A99B3]">
            Search by company or contact. We surface peers at the same firm and
            similar companies in-sector.
          </p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A99B3]" />
          <input
            value={suggestQ}
            onChange={(e) => setSuggestQ(e.target.value)}
            placeholder="Company or contact name…"
            className="w-full rounded-lg border border-[#1A2640] bg-[#131D2E] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-[#8A99B3] outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
          />
        </div>

        {!searchSuggestions ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {autoSuggestions.map((c) => (
              <SuggestionCard key={c.id} c={c} onAdd={() => addContact(c)} />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A99B3]">
                Matching contacts
              </h4>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {searchSuggestions.matches.map((c) => (
                  <SuggestionCard key={c.id} c={c} onAdd={() => addContact(c)} />
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A99B3]">
                Others at this company
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                {searchSuggestions.othersAtCompany.length ? (
                  searchSuggestions.othersAtCompany.map((c) => (
                    <SuggestionCard
                      key={c.id}
                      c={c}
                      onAdd={() => addContact(c)}
                    />
                  ))
                ) : (
                  <p className="text-sm text-[#8A99B3]">
                    No additional contacts at that company outside the network.
                  </p>
                )}
              </div>
            </div>
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A99B3]">
                Similar companies in same sector
              </h4>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {searchSuggestions.similarSector.slice(0, 12).map((c) => (
                  <SuggestionCard
                    key={c.id}
                    c={c}
                    onAdd={() => addContact(c)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      <PipelineDrawer
        open={Boolean(drawerEntry)}
        entry={drawerEntry}
        onClose={() => setDrawerEntry(null)}
        onSave={(id, patch) => void updateEntry(id, patch)}
      />
    </div>
  )
}

function SuggestionCard({
  c,
  onAdd,
}: {
  c: ExternalContact
  onAdd: () => void
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#1A2640] bg-[#0F1623] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="font-medium text-white">{c.name}</div>
        <div className="text-xs text-[#8A99B3]">
          {c.title} · {c.company}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <SectorTag sector={c.sector} className="text-[10px]" />
          <span className="rounded-md border border-[#D97706]/40 bg-[#D97706]/10 px-2 py-0.5 text-[10px] font-medium text-[#FBBF24]">
            Not in Network
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="shrink-0 rounded-lg bg-[#1B4FD8] px-3 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
      >
        + Add to Pipeline
      </button>
    </div>
  )
}
