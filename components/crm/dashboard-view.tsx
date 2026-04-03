"use client"

import Link from "next/link"
import { ArrowRight, Inbox } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useCrmData } from "@/contexts/crm-data-context"
import { usePipeline } from "@/contexts/pipeline-context"
import { EmptyState } from "@/components/crm/empty-state"
import { MetricCard } from "@/components/crm/metric-card"
import { SectorTag } from "@/components/crm/sector-tag"
import { formatDateTime, formatShortDate } from "@/lib/format"
import { findNetNewContactsGrouped } from "@/lib/net-new"
import type { CorporatePartner, ExternalContact, Sector } from "@/lib/types"

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-4 w-48 rounded bg-[#131D2E]" />
        <div className="h-3 w-72 rounded bg-[#131D2E]" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-[#1A2640] bg-[#0F1623]"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-80 rounded-xl border border-[#1A2640] bg-[#0F1623] lg:col-span-3" />
        <div className="h-80 rounded-xl border border-[#1A2640] bg-[#0F1623] lg:col-span-2" />
      </div>
      <div className="h-64 rounded-xl border border-[#1A2640] bg-[#0F1623]" />
    </div>
  )
}

function isQ1_2025(iso: string) {
  const d = new Date(iso)
  return d.getFullYear() === 2025 && d.getMonth() <= 2
}

export function DashboardView() {
  const { teamLeads, findTeamLead, loading: crmLoading } = useCrmData()
  const { entries } = usePipeline()
  const [partners, setPartners] = useState<CorporatePartner[]>([])
  const [externals, setExternals] = useState<ExternalContact[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [pRes, eRes] = await Promise.all([
          fetch("/api/crm/corporate-partners", { cache: "no-store" }),
          fetch("/api/crm/external-contacts", { cache: "no-store" }),
        ])
        const pJson = pRes.ok ? await pRes.json() : { partners: [] }
        const eJson = eRes.ok ? await eRes.json() : { contacts: [] }
        if (!cancelled) {
          setPartners(pJson.partners ?? [])
          setExternals(eJson.contacts ?? [])
        }
      } catch {
        if (!cancelled) {
          setPartners([])
          setExternals([])
        }
      } finally {
        if (!cancelled) setDataLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const openPipeline = useMemo(
    () => entries.filter((e) => e.status !== "Converted" && e.status !== "Passed"),
    [entries],
  )

  const netNewGrouped = useMemo(
    () => findNetNewContactsGrouped(partners, externals),
    [partners, externals],
  )
  const netNewCount = useMemo(
    () => Object.values(netNewGrouped).flat().length,
    [netNewGrouped],
  )

  const convertedQ = useMemo(
    () => entries.filter((e) => e.status === "Converted" && isQ1_2025(e.updatedAt)),
    [entries],
  )

  const topNetNewCompanies = useMemo(() => {
    const notNet = externals.filter((c) => !c.isInOurNetwork)
    const map = new Map<string, { sector: Sector; count: number }>()
    for (const c of notNet) {
      const cur = map.get(c.company)
      if (cur) cur.count += 1
      else map.set(c.company, { sector: c.sector, count: 1 })
    }
    return [...map.entries()]
      .map(([company, v]) => ({ company, ...v }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8)
  }, [externals])

  const lastActiveByLead = useMemo(() => {
    const m = new Map<string, string>()
    for (const e of entries) {
      const prev = m.get(e.teamLeadId)
      if (!prev || new Date(e.updatedAt) > new Date(prev)) {
        m.set(e.teamLeadId, e.updatedAt)
      }
    }
    return m
  }, [entries])

  const recentActivity = useMemo(() => {
    return [...entries]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 10)
  }, [entries])

  const leads = teamLeads ?? []
  const loading = crmLoading || dataLoading

  if (loading) return <DashboardSkeleton />

  return (
    <div className="space-y-8">
      <div>
        <h1 className="sr-only">Dashboard</h1>
        <p className="text-sm text-[#8A99B3]">
          Corporate Partner Network Overview
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Network Partners"
          value={partners.length}
          trendLabel="+3 this month"
        />
        <MetricCard
          label="Open Pipeline"
          value={openPipeline.length}
          trendLabel="Active deals"
        />
        <MetricCard
          label="Net New Opportunities"
          value={netNewCount}
          trendLabel="Not in network"
        />
        <MetricCard
          label="Converted This Quarter"
          value={convertedQ.length}
          trendLabel="Q1 2025"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h3 className="mb-3 text-sm font-semibold tracking-tight text-white">
            Team Pipeline Activity
          </h3>
          <div className="overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-[0_1px_0_rgba(255,255,255,0.04)]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1A2640] bg-[#131D2E]/50 text-xs text-[#8A99B3]">
                <tr>
                  <th className="px-4 py-3 font-medium">Team Lead</th>
                  <th className="px-4 py-3 font-medium">Specialization</th>
                  <th className="px-4 py-3 font-medium">Pipeline</th>
                  <th className="px-4 py-3 font-medium">Last Active</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((tl) => {
                  const count = entries.filter(
                    (e) => e.teamLeadId === tl.id,
                  ).length
                  const last = lastActiveByLead.get(tl.id)
                  return (
                    <tr
                      key={tl.id}
                      className="border-b border-[#1A2640]/80 last:border-0 hover:bg-[#131D2E]/40"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/team?lead=${tl.id}`}
                          className="font-medium text-white hover:text-[#60A5FA]"
                        >
                          {tl.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {tl.specializations.map((s) => (
                            <SectorTag key={s} sector={s} className="text-[10px]" />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#8A99B3]">{count}</td>
                      <td className="px-4 py-3 text-[#8A99B3]">
                        {last ? formatShortDate(last) : "—"}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold tracking-tight text-white">
            Top Net New Opportunities
          </h3>
          <div className="space-y-3">
            {topNetNewCompanies.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No net-new companies"
                description="Add external contacts in your database or connect the RE API."
              />
            ) : (
              topNetNewCompanies.map((row) => (
                <div
                  key={row.company}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1A2640] bg-[#0F1623] px-4 py-3 shadow-[0_1px_0_rgba(255,255,255,0.04)]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-white">
                      {row.company}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <SectorTag sector={row.sector} className="text-[10px]" />
                      <span className="text-xs text-[#8A99B3]">
                        {row.count} contacts available
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/pipeline"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1B4FD8] px-3 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
                  >
                    Add to Pipeline
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-semibold tracking-tight text-white">
          Recent Activity
        </h3>
        <div className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-4 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
          <ol className="relative space-y-0">
            {recentActivity.map((e, idx) => {
              const lead = findTeamLead(e.teamLeadId)
              return (
                <li key={e.id} className="flex gap-4 pb-6 last:pb-0">
                  <div className="relative flex flex-col items-center">
                    <div className="z-10 h-2.5 w-2.5 rounded-full bg-[#1B4FD8] ring-4 ring-[#0F1623]" />
                    {idx < recentActivity.length - 1 ? (
                      <div className="absolute top-2.5 h-full w-px bg-[#1A2640]" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="text-sm text-white">
                      <span className="font-medium">Pipeline update</span>
                      <span className="text-[#8A99B3]"> — </span>
                      <span>{e.contact.name}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-[#8A99B3]">
                      {lead?.name ?? "Team"} · {e.status} ·{" "}
                      {formatDateTime(e.updatedAt)}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>
    </div>
  )
}
