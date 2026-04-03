"use client"

import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import { GripVertical } from "lucide-react"
import { SectorTag } from "@/components/crm/sector-tag"
import { PriorityDot } from "@/components/crm/priority-dot"
import type { PipelineEntry, PipelineStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const COLUMNS: PipelineStatus[] = [
  "Researching",
  "Outreach",
  "In Conversation",
  "Converted",
  "Passed",
]

function KanbanColumn({
  status,
  count,
  children,
}: {
  status: PipelineStatus
  count: number
  children: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <div className="flex min-w-[220px] flex-1 flex-col">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-xs font-semibold tracking-tight text-white">
          {status}
        </span>
        <span className="rounded-full bg-[#131D2E] px-2 py-0.5 text-[11px] font-medium text-[#8A99B3]">
          {count}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-[420px] flex-1 space-y-2 rounded-xl border bg-[#0F1623] p-2 shadow-[0_1px_0_rgba(255,255,255,0.04)]",
          isOver ? "border-[#1B4FD8]/60" : "border-[#1A2640]",
        )}
      >
        {children}
      </div>
    </div>
  )
}

function KanbanCard({
  entry,
  onOpen,
}: {
  entry: PipelineEntry
  onOpen: (e: PipelineEntry) => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: entry.id })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex w-full gap-2 rounded-lg border border-[#1A2640] bg-[#131D2E] p-2 text-left shadow-sm transition hover:border-[#1B4FD8]/30",
        isDragging && "opacity-60 ring-2 ring-[#1B4FD8]/40",
      )}
    >
      <button
        type="button"
        className="mt-0.5 cursor-grab rounded-md p-1 text-[#8A99B3] hover:bg-[#0F1623] hover:text-white active:cursor-grabbing"
        aria-label="Drag to move"
        {...listeners}
        {...attributes}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onOpen(entry)}
        className="min-w-0 flex-1 rounded-md p-1 text-left"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-white">
              {entry.contact.name}
            </div>
            <div className="truncate text-xs text-[#8A99B3]">
              {entry.contact.company}
            </div>
          </div>
          <PriorityDot priority={entry.priority} />
        </div>
        <div className="mt-2">
          <SectorTag sector={entry.contact.sector} className="text-[10px]" />
        </div>
        {entry.notes ? (
          <p className="mt-2 line-clamp-2 text-xs text-[#8A99B3]">
            {entry.notes}
          </p>
        ) : null}
      </button>
    </div>
  )
}

export function PipelineKanban({
  entries,
  onStatusChange,
  onOpen,
}: {
  entries: PipelineEntry[]
  onStatusChange: (
    id: string,
    status: PipelineStatus,
  ) => void | Promise<void>
  onOpen: (e: PipelineEntry) => void
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  )

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return
    const activeId = String(active.id)
    let nextStatus: PipelineStatus | undefined
    if (COLUMNS.includes(over.id as PipelineStatus)) {
      nextStatus = over.id as PipelineStatus
    } else {
      nextStatus = entries.find((e) => e.id === over.id)?.status
    }
    if (!nextStatus) return
    const current = entries.find((e) => e.id === activeId)
    if (!current || current.status === nextStatus) return
    void onStatusChange(activeId, nextStatus)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={rectIntersection}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-2">
        {COLUMNS.map((col) => {
          const colEntries = entries.filter((e) => e.status === col)
          return (
            <KanbanColumn key={col} status={col} count={colEntries.length}>
              {colEntries.map((e) => (
                <KanbanCard key={e.id} entry={e} onOpen={onOpen} />
              ))}
            </KanbanColumn>
          )
        })}
      </div>
    </DndContext>
  )
}
