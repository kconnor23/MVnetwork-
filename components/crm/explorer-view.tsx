"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, ChevronRight, Search } from "lucide-react"
import { toast } from "sonner"
import { useCrmData } from "@/contexts/crm-data-context"
import { gapAnalysisRows } from "@/lib/stats"
import { sectorDotClass } from "@/lib/sector-styles"
import { usePipeline } from "@/contexts/pipeline-context"
import { SectorTag } from "@/components/crm/sector-tag"
import type { CorporatePartner, ExternalContact, Sector } from "@/lib/types"
import { cn } from "@/lib/utils"
import { AnimatePresence, motion } from "framer-motion"

const SECTORS: Sector[] = [
  "Homebuilders",
  "Commercial RE",
  "Sustainability",
  "Multifamily",
  "Industrial",
  "Finance",
  "Insurance",
]

const PAGE = 20

type CompanyRow = {
  company: string
  sector: Sector
  size: ExternalContact["companySize"]
  geography: string
  contacts: ExternalContact[]
}

function groupCompanies(contacts: ExternalContact[]): CompanyRow[] {
  const map = new Map<string, ExternalContact[]>()
  for (const c of contacts) {
    if (!map.has(c.company)) map.set(c.company, [])
    map.get(c.company)!.push(c)
  }
  return [...map.entries()].map(([company, list]) => {
    const sector = list[0]!.sector
    const size = list.some((c) => c.companySize === "Enterprise")
      ? "Enterprise"
      : list.some((c) => c.companySize === "Mid-Market")
        ? "Mid-Market"
        : "SMB"
    const geos = [...new Set(list.map((c) => c.geography))]
    const geography = geos.length > 2 ? "Multiple regions" : geos.join(" · ")
    return { company, sector, size, geography, contacts: list }
  })
}

function ExplorerSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="mx-auto h-12 max-w-xl rounded-xl bg-[#131D2E]" />
      <div className="flex gap-6">
        <div className="h-[480px] w-[280px] rounded-xl bg-[#131D2E]" />
        <div className="flex-1 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-[#0F1623]" />
          ))}
        </div>
      </div>
    </div>
  )
}

export function ExplorerView() {
  const { defaultTeamLeadId, loading: crmLoading } = useCrmData()
  const { addFromContact } = usePipeline()
  const [partners, setPartners] = useState<CorporatePartner[]>([])
  const [externals, setExternals] = useState<ExternalContact[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch("/api/crm/corporate-partners", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { partners: [] },
      ),
      fetch("/api/crm/external-contacts", { cache: "no-store" }).then((r) =>
        r.ok ? r.json() : { contacts: [] },
      ),
    ])
      .then(([a, b]) => {
        if (!cancelled) {
          setPartners((a as { partners?: CorporatePartner[] }).partners ?? [])
          setExternals((b as { contacts?: ExternalContact[] }).contacts ?? [])
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPartners([])
          setExternals([])
        }
      })
      .finally(() => {
        if (!cancelled) setDataLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const [q, setQ] = useState("")
  const [sectors, setSectors] = useState<Set<Sector>>(new Set())
  const [sizeFilter, setSizeFilter] = useState<
    "All" | ExternalContact["companySize"]
  >("All")
  const [geo, setGeo] = useState("")
  const [net, setNet] = useState<"All" | "in" | "out">("All")
  const [page, setPage] = useState(0)
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [gapOpen, setGapOpen] = useState(false)

  const filteredContacts = useMemo(() => {
    const ql = q.trim().toLowerCase()
    const gl = geo.trim().toLowerCase()
    return externals.filter((c) => {
      if (sectors.size && !sectors.has(c.sector)) return false
      if (sizeFilter !== "All" && c.companySize !== sizeFilter) return false
      if (gl && !c.geography.toLowerCase().includes(gl)) return false
      if (net === "in" && !c.isInOurNetwork) return false
      if (net === "out" && c.isInOurNetwork) return false
      if (ql) {
        const blob = `${c.name} ${c.company} ${c.email}`.toLowerCase()
        if (!blob.includes(ql)) return false
      }
      return true
    })
  }, [q, sectors, sizeFilter, geo, net, externals])

  const companies = useMemo(
    () => groupCompanies(filteredContacts),
    [filteredContacts],
  )

  const pageRows = useMemo(() => {
    const start = page * PAGE
    return companies.slice(start, start + PAGE)
  }, [companies, page])

  const totalPages = Math.max(1, Math.ceil(companies.length / PAGE))

  function toggleSector(s: Sector) {
    setSectors((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })
    setPage(0)
  }

  function clearFilters() {
    setSectors(new Set())
    setSizeFilter("All")
    setGeo("")
    setNet("All")
    setQ("")
    setPage(0)
  }

  function exportGapCsv() {
    const rows = gapAnalysisRows(partners, externals)
    const header = [
      "sector",
      "our_companies",
      "total_companies",
      "gap_companies",
      "our_contacts",
      "total_contacts",
    ]
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.sector,
          r.inOurCompanies,
          r.totalCompanies,
          r.gapCompanies,
          r.ourContacts,
          r.totalContacts,
        ].join(","),
      ),
    ]
    const blob = new Blob([lines.join("\n")], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "mv-network-gap-analysis.csv"
    a.click()
    URL.revokeObjectURL(url)
    toast.success("Exported CSV")
  }

  const ready = !crmLoading && !dataLoading
  if (!ready) return <ExplorerSkeleton />

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="sr-only">Network Explorer</h1>
        <p className="mx-auto max-w-2xl text-sm text-[#8A99B3]">
          Search 8,000+ real estate companies and contacts…
        </p>
        <p className="mt-1 text-xs text-[#8A99B3]">
          Find net new partners for your sector
        </p>
        <div className="relative mx-auto mt-6 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8A99B3]" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(0)
            }}
            className="w-full rounded-xl border border-[#1A2640] bg-[#131D2E] py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-[#8A99B3] outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
            placeholder="Search companies or contacts…"
          />
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-[280px]">
          <div className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#8A99B3]">
                Filters
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-[#1B4FD8] hover:text-[#2563EB]"
              >
                Clear Filters
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="mb-2 text-xs font-medium text-[#8A99B3]">
                  Sector
                </div>
                <div className="space-y-2">
                  {SECTORS.map((s) => (
                    <label
                      key={s}
                      className="flex cursor-pointer items-center gap-2 text-sm text-white"
                    >
                      <input
                        type="checkbox"
                        checked={sectors.has(s)}
                        onChange={() => toggleSector(s)}
                        className="rounded border-[#1A2640] bg-[#131D2E] text-[#1B4FD8] focus:ring-[#1B4FD8]"
                      />
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          sectorDotClass[s],
                        )}
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#8A99B3]">
                  Company Size
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["All", "Enterprise", "Mid-Market", "SMB"] as const).map(
                    (sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => {
                          setSizeFilter(sz)
                          setPage(0)
                        }}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs font-medium",
                          sizeFilter === sz
                            ? "border-[#1B4FD8] bg-[rgba(27,79,216,0.15)] text-white"
                            : "border-[#1A2640] text-[#8A99B3] hover:text-white",
                        )}
                      >
                        {sz}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#8A99B3]">
                  Geography
                </label>
                <input
                  value={geo}
                  onChange={(e) => {
                    setGeo(e.target.value)
                    setPage(0)
                  }}
                  placeholder="e.g. United States"
                  className="w-full rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
                />
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#8A99B3]">
                  Network Status
                </div>
                <div className="space-y-2 text-sm text-white">
                  {(
                    [
                      ["All", "All"],
                      ["in", "In Network"],
                      ["out", "Not In Network"],
                    ] as const
                  ).map(([v, label]) => (
                    <label key={v} className="flex cursor-pointer gap-2">
                      <input
                        type="radio"
                        name="net"
                        checked={net === v}
                        onChange={() => {
                          setNet(v)
                          setPage(0)
                        }}
                        className="border-[#1A2640] bg-[#131D2E] text-[#1B4FD8] focus:ring-[#1B4FD8]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setGapOpen(true)}
              className="rounded-lg bg-[#1B4FD8] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
            >
              Run Gap Analysis
            </button>
          </div>

          {pageRows.length === 0 ? (
            <div className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-12 text-center text-sm text-[#8A99B3]">
              No companies match your filters. Try clearing filters or broadening
              search.
            </div>
          ) : (
            <div className="space-y-3">
              {pageRows.map((row) => {
                const inNet = row.contacts.filter((c) => c.isInOurNetwork)
                  .length
                const open = expanded.has(row.company)
                return (
                  <div
                    key={row.company}
                    className="overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-[0_1px_0_rgba(255,255,255,0.04)]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((prev) => {
                          const n = new Set(prev)
                          if (n.has(row.company)) n.delete(row.company)
                          else n.add(row.company)
                          return n
                        })
                      }
                      className="flex w-full items-start gap-3 p-4 text-left"
                    >
                      {open ? (
                        <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#8A99B3]" />
                      ) : (
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#8A99B3]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-white">
                            {row.company}
                          </span>
                          <SectorTag sector={row.sector} className="text-[10px]" />
                          <span className="rounded-md border border-[#1A2640] bg-[#131D2E] px-2 py-0.5 text-[10px] font-medium text-[#8A99B3]">
                            {row.size}
                          </span>
                          <span className="text-xs text-[#8A99B3]">
                            {row.geography}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-[#8A99B3]">
                          {inNet} in network / {row.contacts.length} total contacts
                        </div>
                      </div>
                    </button>
                    <AnimatePresence initial={false}>
                      {open ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-[#1A2640] bg-[#131D2E]/30"
                        >
                          <div className="space-y-2 p-4">
                            {row.contacts.map((c) => (
                              <div
                                key={c.id}
                                className="flex flex-col gap-2 rounded-lg border border-[#1A2640]/80 bg-[#0F1623] p-3 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="min-w-0">
                                  <div className="text-sm font-medium text-white">
                                    {c.name}
                                  </div>
                                  <div className="text-xs text-[#8A99B3]">
                                    {c.title} · {c.email}
                                  </div>
                                </div>
                                <div className="shrink-0">
                                  {c.isInOurNetwork ? (
                                    <span className="rounded-md border border-[#16A34A]/40 bg-[#16A34A]/10 px-2 py-1 text-[11px] font-medium text-[#4ADE80]">
                                      In Network ✓
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const tl = defaultTeamLeadId()
                                        if (!tl) return
                                        void addFromContact(c, tl)
                                      }}
                                      className="rounded-lg bg-[#1B4FD8] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB]"
                                    >
                                      + Add to Pipeline
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between text-xs text-[#8A99B3]">
            <span>
              Page {page + 1} of {totalPages} · {companies.length} companies
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-[#1A2640] px-3 py-1.5 font-medium text-white disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() =>
                  setPage((p) => Math.min(totalPages - 1, p + 1))
                }
                className="rounded-lg border border-[#1A2640] px-3 py-1.5 font-medium text-white disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {gapOpen ? (
          <>
            <motion.button
              type="button"
              className="fixed inset-0 z-50 bg-black/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGapOpen(false)}
            />
            <motion.div
              role="dialog"
              className="fixed left-1/2 top-1/2 z-[51] w-[min(100%-24px,640px)] max-h-[min(90vh,720px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-2xl"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <div className="flex items-center justify-between border-b border-[#1A2640] px-5 py-4">
                <h3 className="text-sm font-semibold text-white">
                  Coverage gap analysis
                </h3>
                <button
                  type="button"
                  onClick={() => setGapOpen(false)}
                  className="text-sm text-[#8A99B3] hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="max-h-[calc(min(90vh,720px)-8rem)] overflow-y-auto p-5">
                <div className="space-y-5">
                  {gapAnalysisRows(partners, externals).map(
                    (r) => {
                      const pct =
                        r.totalCompanies > 0
                          ? Math.min(
                              100,
                              Math.round(
                                (r.inOurCompanies / r.totalCompanies) * 100,
                              ),
                            )
                          : 0
                      return (
                        <div key={r.sector}>
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold text-white">
                                {r.sector}
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#8A99B3]">
                                You have {r.ourContacts} contacts at{" "}
                                {r.inOurCompanies} companies. {r.gapCompanies}{" "}
                                more companies in the database have no contacts
                                in your network.
                              </p>
                            </div>
                            <SectorTag sector={r.sector} className="shrink-0 text-[10px]" />
                          </div>
                          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#131D2E]">
                            <div
                              className="h-full rounded-full bg-[#1B4FD8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[11px] text-[#8A99B3]">
                            <span>Our coverage</span>
                            <span>
                              {r.inOurCompanies} / {r.totalCompanies} companies
                            </span>
                          </div>
                        </div>
                      )
                    },
                  )}
                </div>
              </div>
              <div className="border-t border-[#1A2640] px-5 py-4">
                <button
                  type="button"
                  onClick={exportGapCsv}
                  className="w-full rounded-lg bg-[#1B4FD8] py-2.5 text-sm font-medium text-white hover:bg-[#2563EB]"
                >
                  Export as CSV
                </button>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
