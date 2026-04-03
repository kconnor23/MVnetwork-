"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useCrmData } from "@/contexts/crm-data-context"
import { formatShortDate } from "@/lib/format"
import { gapAnalysisRows } from "@/lib/stats"
import { usePipeline } from "@/contexts/pipeline-context"
import { SectorTag } from "@/components/crm/sector-tag"
import { EmptyState } from "@/components/crm/empty-state"
import type {
  CorporatePartner,
  ExternalContact,
  PipelineEntry,
  PipelineStatus,
  TeamLead,
} from "@/lib/types"
import { Users } from "lucide-react"
import { cn } from "@/lib/utils"

const STATUS_PILL: Record<PipelineStatus, string> = {
  Researching: "bg-[rgba(27,79,216,0.15)] text-[#60A5FA] border-[rgba(96,165,250,0.3)]",
  Outreach: "bg-[rgba(37,99,235,0.2)] text-[#93C5FD] border-[rgba(147,197,253,0.35)]",
  "In Conversation":
    "bg-[rgba(59,130,246,0.22)] text-[#BFDBFE] border-[rgba(191,219,254,0.35)]",
  Converted: "bg-[rgba(22,163,74,0.15)] text-[#4ADE80] border-[rgba(74,222,128,0.3)]",
  Passed: "bg-[rgba(138,153,179,0.12)] text-[#8A99B3] border-[#1A2640]",
}

const DONUT_COLORS = [
  "#1B4FD8",
  "#2563EB",
  "#3B82F6",
  "#60A5FA",
  "#93C5FD",
]

function TeamSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-[#131D2E]" />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-[#0F1623]" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-72 rounded-xl bg-[#0F1623]" />
        <div className="h-72 rounded-xl bg-[#0F1623]" />
      </div>
    </div>
  )
}

export function TeamView() {
  const { teamLeads: teamLeadsFromApi, loading: crmLoading } = useCrmData()
  const { entries, loading: pipeLoading, updateEntry } = usePipeline()
  const [partners, setPartners] = useState<CorporatePartner[]>([])
  const [externals, setExternals] = useState<ExternalContact[]>([])
  const [dataLoading, setDataLoading] = useState(true)
  const router = useRouter()
  const params = useSearchParams()
  const leadFromUrl = params.get("lead")

  const teamLeads = teamLeadsFromApi ?? []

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

  const selectedLead: string | "all" =
    leadFromUrl && teamLeads.some((t) => t.id === leadFromUrl)
      ? leadFromUrl
      : "all"

  function selectLead(id: string | "all") {
    if (id === "all") router.push("/team")
    else router.push(`/team?lead=${encodeURIComponent(id)}`)
  }

  const filtered = useMemo(() => {
    if (selectedLead === "all") return entries
    return entries.filter((e) => e.teamLeadId === selectedLead)
  }, [entries, selectedLead])

  const barData = useMemo(() => {
    return gapAnalysisRows(partners, externals).map((r) => ({
      sector: r.sector,
      our: r.ourContacts,
      gap: Math.max(0, r.totalContacts - r.ourContacts),
      total: r.totalContacts,
    }))
  }, [partners, externals])

  const donutData = useMemo(() => {
    const statuses: PipelineStatus[] = [
      "Researching",
      "Outreach",
      "In Conversation",
      "Converted",
      "Passed",
    ]
    return statuses.map((s) => ({
      name: s,
      value: entries.filter((e) => e.status === s).length,
    }))
  }, [entries])

  const activeTotal = useMemo(
    () =>
      entries.filter(
        (e) => e.status !== "Converted" && e.status !== "Passed",
      ).length,
    [entries],
  )

  const ready = !crmLoading && !pipeLoading && !dataLoading
  if (!ready) return <TeamSkeleton />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="sr-only">Team View</h1>
        <p className="text-sm text-[#8A99B3]">
          Manager overview across team leads and the master pipeline.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => selectLead("all")}
          className={cn(
            "rounded-xl border p-4 text-left shadow-[0_1px_0_rgba(255,255,255,0.04)] transition",
            selectedLead === "all"
              ? "border-[#1B4FD8] bg-[#131D2E]"
              : "border-[#1A2640] bg-[#0F1623] hover:border-[#1B4FD8]/40",
          )}
        >
          <div className="text-xs font-medium text-[#8A99B3]">All Team</div>
          <div className="mt-2 text-2xl font-semibold text-white">
            {entries.length}
          </div>
          <div className="mt-1 text-[11px] text-[#8A99B3]">Pipeline entries</div>
        </button>
        {teamLeads.map((tl) => {
          const count = entries.filter((e) => e.teamLeadId === tl.id).length
          return (
            <button
              key={tl.id}
              type="button"
              onClick={() => selectLead(tl.id)}
              className={cn(
                "rounded-xl border p-4 text-left shadow-[0_1px_0_rgba(255,255,255,0.04)] transition",
                selectedLead === tl.id
                  ? "border-[#1B4FD8] bg-[#131D2E]"
                  : "border-[#1A2640] bg-[#0F1623] hover:border-[#1B4FD8]/40",
              )}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1B4FD8] text-xs font-semibold text-white">
                  {tl.initials}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">
                    {tl.name}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {tl.specializations.map((s) => (
                      <SectorTag key={s} sector={s} className="text-[9px]" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-xs text-[#8A99B3]">
                Pipeline ·{" "}
                <span className="font-medium text-white">{count}</span>
              </div>
            </button>
          )
        })}
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold text-white">
          Master pipeline
        </h3>
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No entries for this filter"
            description="Select another team lead or reset to All Team."
            action={
              <button
                type="button"
                onClick={() => selectLead("all")}
                className="rounded-lg bg-[#1B4FD8] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
              >
                Show all
              </button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-[0_1px_0_rgba(255,255,255,0.04)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-b border-[#1A2640] bg-[#131D2E]/50 text-xs text-[#8A99B3]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Contact</th>
                    <th className="px-4 py-3 font-medium">Company</th>
                    <th className="px-4 py-3 font-medium">Sector</th>
                    <th className="px-4 py-3 font-medium">Team Lead</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Last Updated</th>
                    <th className="px-4 py-3 font-medium">Reassign</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e) => (
                    <TeamTableRow
                      key={e.id}
                      entry={e}
                      teamLeads={teamLeads}
                      onReassign={(teamLeadId) =>
                        void updateEntry(e.id, { teamLeadId })
                      }
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
          <h3 className="mb-4 text-sm font-semibold text-white">
            Sector coverage
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid stroke="#1A2640" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="sector"
                  width={108}
                  tick={{ fill: "#8A99B3", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#131D2E",
                    border: "1px solid #1A2640",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#fff" }}
                />
                <Bar dataKey="our" stackId="a" fill="#1B4FD8" radius={[0, 0, 0, 0]} />
                <Bar dataKey="gap" stackId="a" fill="#131D2E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-[#8A99B3]">
            Blue shows contacts in your network; remainder is addressable
            universe in your CRM database.
          </p>
        </section>

        <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
          <h3 className="mb-4 text-sm font-semibold text-white">
            Pipeline by status
          </h3>
          <div className="relative h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {donutData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={DONUT_COLORS[i % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#131D2E",
                    border: "1px solid #1A2640",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pr-4">
              <div className="text-center">
                <div className="text-2xl font-semibold text-white">
                  {activeTotal}
                </div>
                <div className="text-[11px] text-[#8A99B3]">active entries</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function TeamTableRow({
  entry,
  teamLeads,
  onReassign,
}: {
  entry: PipelineEntry
  teamLeads: TeamLead[]
  onReassign: (teamLeadId: string) => void
}) {
  const lead = teamLeads.find((t) => t.id === entry.teamLeadId)
  return (
    <tr className="border-b border-[#1A2640]/80 last:border-0 hover:bg-[#131D2E]/40">
      <td className="px-4 py-3 font-medium text-white">
        <Link
          href="/pipeline"
          className="hover:text-[#60A5FA]"
        >
          {entry.contact.name}
        </Link>
      </td>
      <td className="px-4 py-3 text-[#8A99B3]">{entry.contact.company}</td>
      <td className="px-4 py-3">
        <SectorTag sector={entry.contact.sector} className="text-[10px]" />
      </td>
      <td className="px-4 py-3 text-[#8A99B3]">{lead?.name ?? "—"}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            "inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium",
            STATUS_PILL[entry.status],
          )}
        >
          {entry.status}
        </span>
      </td>
      <td className="px-4 py-3 text-[#8A99B3]">{entry.priority}</td>
      <td className="px-4 py-3 text-[#8A99B3]">
        {formatShortDate(entry.updatedAt)}
      </td>
      <td className="px-4 py-3">
        <select
          value={entry.teamLeadId}
          onChange={(ev) => onReassign(ev.target.value)}
          className="w-full min-w-[140px] rounded-lg border border-[#1A2640] bg-[#131D2E] px-2 py-1.5 text-xs text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
        >
          {teamLeads.map((tl) => (
            <option key={tl.id} value={tl.id}>
              {tl.name}
            </option>
          ))}
        </select>
      </td>
    </tr>
  )
}
