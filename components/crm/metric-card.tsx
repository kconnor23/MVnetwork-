import { TrendingUp } from "lucide-react"

export function MetricCard({
  label,
  value,
  trendLabel,
}: {
  label: string
  value: string | number
  trendLabel?: string
}) {
  return (
    <div className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
      <div className="text-xs font-medium text-[#8A99B3]">{label}</div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="text-3xl font-semibold tracking-tight text-white">
          {value}
        </div>
        {trendLabel ? (
          <div className="flex items-center gap-1 text-xs font-medium text-[#1B4FD8]">
            <TrendingUp className="h-3.5 w-3.5" />
            {trendLabel}
          </div>
        ) : null}
      </div>
    </div>
  )
}
