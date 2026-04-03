import type { LucideIcon } from "lucide-react"

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[#1A2640] bg-[#0F1623] px-8 py-16 text-center shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#131D2E] text-[#8A99B3]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-semibold tracking-tight text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[#8A99B3]">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  )
}
