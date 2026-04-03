import type { Sector } from "./types"

export const sectorTagClass: Record<Sector, string> = {
  Homebuilders:
    "bg-[rgba(27,79,216,0.15)] text-[#60A5FA] border-[rgba(96,165,250,0.3)]",
  "Commercial RE":
    "bg-[rgba(14,116,144,0.15)] text-[#22D3EE] border-[rgba(34,211,238,0.3)]",
  Sustainability:
    "bg-[rgba(20,143,119,0.15)] text-[#34D399] border-[rgba(52,211,153,0.3)]",
  Multifamily:
    "bg-[rgba(79,70,229,0.15)] text-[#A78BFA] border-[rgba(167,139,250,0.3)]",
  Industrial:
    "bg-[rgba(30,58,138,0.15)] text-[#93C5FD] border-[rgba(147,197,253,0.3)]",
  Finance:
    "bg-[rgba(27,79,216,0.15)] text-[#3B82F6] border-[rgba(59,130,246,0.3)]",
  Insurance:
    "bg-[rgba(8,75,160,0.15)] text-[#7DD3FC] border-[rgba(125,211,252,0.3)]",
}

export const sectorDotClass: Record<Sector, string> = {
  Homebuilders: "bg-[#60A5FA]",
  "Commercial RE": "bg-[#22D3EE]",
  Sustainability: "bg-[#34D399]",
  Multifamily: "bg-[#A78BFA]",
  Industrial: "bg-[#93C5FD]",
  Finance: "bg-[#3B82F6]",
  Insurance: "bg-[#7DD3FC]",
}
