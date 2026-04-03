import { cn } from "@/lib/utils"
import { sectorTagClass } from "@/lib/sector-styles"
import type { Sector } from "@/lib/types"

export function SectorTag({
  sector,
  className,
}: {
  sector: Sector
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
        sectorTagClass[sector],
        className,
      )}
    >
      {sector}
    </span>
  )
}
