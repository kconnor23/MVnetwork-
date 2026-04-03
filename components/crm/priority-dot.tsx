import type { Priority } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PriorityDot({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 rounded-full",
        priority === "High" && "bg-[#DC2626]",
        priority === "Medium" && "bg-[#D97706]",
        priority === "Low" && "bg-[#8A99B3]",
      )}
      title={priority}
    />
  )
}
