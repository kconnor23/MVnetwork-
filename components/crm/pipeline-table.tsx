"use client"

import { useMemo, useState } from "react"
import { KanbanSquare, Pencil, Trash2 } from "lucide-react"
import { useCrmData } from "@/contexts/crm-data-context"
import { formatShortDate } from "@/lib/format"
import { SectorTag } from "@/components/crm/sector-tag"
import { PriorityDot } from "@/components/crm/priority-dot"
import { EmptyState } from "@/components/crm/empty-state"
import type { PipelineEntry, PipelineStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

type SortKey =
  | "contact"
  | "company"
  | "sector"
  | "status"
  | "priority"
  | "lead"
  | "updated"

const STATUS_PILL: Record<PipelineStatus, string> = {
  Researching: "bg-[rgba(27,79,216,0.15)] text-[#60A5FA] border-[rgba(96,165,250,0.3)]",
  Outreach: "bg-[rgba(27,79,216,0.2)] text-[#93C5FD] border-[rgba(147,197,253,0.35)]",
  "In Conversation":
    "bg-[rgba(27,79,216,0.25)] text-[#BFDBFE] border-[rgba(191,219,254,0.35)]",
  Converted: "bg-[rgba(22,163,74,0.15)] text-[#4ADE80] border-[rgba(74,222,128,0.3)]",
  Passed: "bg-[rgba(138,153,179,0.12)] text-[#8A99B3] border-[#1A2640]",
}

export function PipelineTable({
  entries,
  onEdit,
  onRemove,
}: {
  entries: PipelineEntry[]
  onEdit: (e: PipelineEntry) => void
  onRemove: (id: string) => void
}) {
  const { findTeamLead } = useCrmData()
  const [sortKey, setSortKey] = useState<SortKey>("updated")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")

  const sorted = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1
    return [...entries].sort((a, b) => {
      const cmp = (x: string | number, y: string | number) =>
        x < y ? -1 : x > y ? 1 : 0
      switch (sortKey) {
        case "contact":
          return cmp(a.contact.name, b.contact.name) * dir
        case "company":
          return cmp(a.contact.company, b.contact.company) * dir
        case "sector":
          return cmp(a.contact.sector, b.contact.sector) * dir
        case "status":
          return cmp(a.status, b.status) * dir
        case "priority": {
          const order = { High: 0, Medium: 1, Low: 2 }
          return (order[a.priority] - order[b.priority]) * dir
        }
        case "lead": {
          const la = findTeamLead(a.teamLeadId)?.name ?? ""
          const lb = findTeamLead(b.teamLeadId)?.name ?? ""
          return cmp(la, lb) * dir
        }
        case "updated":
          return (
            (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()) *
            dir
          )
        default:
          return 0
      }
    })
  }, [entries, sortKey, sortDir, findTeamLead])

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setSortDir(key === "updated" ? "desc" : "asc")
    }
  }

  if (entries.length === 0) {
    return (
      <EmptyState
        icon={KanbanSquare}
        title="No pipeline entries"
        description="Add contacts from suggestions below or the Network Explorer."
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead className="border-b border-[#1A2640] bg-[#131D2E]/50 text-xs text-[#8A99B3]">
            <tr>
              {(
                [
                  ["contact", "Contact"],
                  ["company", "Company"],
                  ["sector", "Sector"],
                  ["status", "Status"],
                  ["priority", "Priority"],
                  ["lead", "Team Lead"],
                  ["updated", "Last Updated"],
                ] as const
              ).map(([key, label]) => (
                <th key={key} className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort(key)}
                    className={cn(
                      "inline-flex items-center gap-1 hover:text-white",
                      sortKey === key && "text-white",
                    )}
                  >
                    {label}
                    {sortKey === key ? (
                      <span className="text-[10px]">
                        {sortDir === "asc" ? "↑" : "↓"}
                      </span>
                    ) : null}
                  </button>
                </th>
              ))}
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((e) => {
              const lead = findTeamLead(e.teamLeadId)
              return (
                <tr
                  key={e.id}
                  className="border-b border-[#1A2640]/80 last:border-0 hover:bg-[#131D2E]/40"
                >
                  <td className="px-4 py-3 font-medium text-white">
                    {e.contact.name}
                  </td>
                  <td className="px-4 py-3 text-[#8A99B3]">
                    {e.contact.company}
                  </td>
                  <td className="px-4 py-3">
                    <SectorTag sector={e.contact.sector} />
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium",
                        STATUS_PILL[e.status],
                      )}
                    >
                      {e.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 text-xs text-[#8A99B3]">
                      <PriorityDot priority={e.priority} />
                      {e.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#8A99B3]">
                    {lead?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-[#8A99B3]">
                    {formatShortDate(e.updatedAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(e)}
                        className="rounded-lg p-2 text-[#8A99B3] hover:bg-[#131D2E] hover:text-white"
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(e.id)}
                        className="rounded-lg p-2 text-[#8A99B3] hover:bg-[#131D2E] hover:text-[#DC2626]"
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
