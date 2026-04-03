"use client"

import { useState } from "react"
import { Drawer } from "@/components/crm/drawer"
import { ThesisDrivenContacts } from "@/components/crm/thesis-driven-contacts"
import { SectorTag } from "@/components/crm/sector-tag"
import { PriorityDot } from "@/components/crm/priority-dot"
import { useCrmData } from "@/contexts/crm-data-context"
import type { PipelineEntry, PipelineStatus, Priority } from "@/lib/types"

const STATUSES: PipelineStatus[] = [
  "Researching",
  "Outreach",
  "In Conversation",
  "Converted",
  "Passed",
]

const PRIORITIES: Priority[] = ["High", "Medium", "Low"]

export function PipelineDrawer({
  open,
  entry,
  onClose,
  onSave,
}: {
  open: boolean
  entry: PipelineEntry | null
  onClose: () => void
  onSave: (
    id: string,
    patch: Partial<
      Pick<PipelineEntry, "status" | "priority" | "notes" | "teamLeadId">
    >,
  ) => void | Promise<void>
}) {
  if (!entry) return null
  return (
    <PipelineDrawerInner
      key={entry.id}
      open={open}
      entry={entry}
      onClose={onClose}
      onSave={onSave}
    />
  )
}

function PipelineDrawerInner({
  open,
  entry,
  onClose,
  onSave,
}: {
  open: boolean
  entry: PipelineEntry
  onClose: () => void
  onSave: (
    id: string,
    patch: Partial<
      Pick<PipelineEntry, "status" | "priority" | "notes" | "teamLeadId">
    >,
  ) => void | Promise<void>
}) {
  const { findTeamLead } = useCrmData()
  const [notes, setNotes] = useState(entry.notes)
  const [status, setStatus] = useState<PipelineStatus>(entry.status)
  const [priority, setPriority] = useState<Priority>(entry.priority)

  const lead = findTeamLead(entry.teamLeadId)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Pipeline details"
      widthClassName="w-[min(100vw-1rem,520px)]"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#1A2640] bg-transparent px-4 py-2 text-sm text-[#8A99B3] hover:bg-[#131D2E] hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              void (async () => {
                await Promise.resolve(
                  onSave(entry.id, { notes, status, priority }),
                )
                onClose()
              })()
            }}
            className="rounded-lg bg-[#1B4FD8] px-4 py-2 text-sm font-medium text-white hover:bg-[#2563EB]"
          >
            Save
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div>
          <div className="text-xs text-[#8A99B3]">Contact</div>
          <div className="text-sm font-semibold text-white">
            {entry.contact.name}
          </div>
          <div className="text-sm text-[#8A99B3]">{entry.contact.title}</div>
        </div>
        <div>
          <div className="text-xs text-[#8A99B3]">Company</div>
          <div className="text-sm text-white">{entry.contact.company}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SectorTag sector={entry.contact.sector} />
          <span className="inline-flex items-center gap-1 text-xs text-[#8A99B3]">
            <PriorityDot priority={priority} />
            {priority} priority
          </span>
        </div>
        <div>
          <div className="text-xs text-[#8A99B3]">Team lead</div>
          <div className="text-sm text-white">{lead?.name ?? "—"}</div>
        </div>
        <ThesisDrivenContacts
          companyName={entry.contact.company}
          enabled={open}
        />
        <div>
          <label className="text-xs text-[#8A99B3]" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PipelineStatus)}
            className="mt-1 w-full rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-[#8A99B3]" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
            className="mt-1 w-full rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-[#8A99B3]" htmlFor="notes">
            Notes
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            className="mt-1 w-full resize-none rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
          />
        </div>
      </div>
    </Drawer>
  )
}
