"use client"

import { Search } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCrmData } from "@/contexts/crm-data-context"

export function AppHeader({ title }: { title: string }) {
  const router = useRouter()
  const { user } = useCrmData()
  const initials =
    user?.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2) ?? "—"

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-[#1A2640] bg-[#080C14]/90 px-6 backdrop-blur-md">
      <div>
        <h1 className="text-sm font-semibold tracking-tight text-white">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new CustomEvent("mv-open-command"))
          }}
          className="hidden items-center gap-2 rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-1.5 text-xs text-[#8A99B3] transition hover:border-[#1B4FD8]/40 hover:text-white sm:flex"
        >
          <Search className="h-3.5 w-3.5" />
          Search
          <kbd className="rounded border border-[#1A2640] bg-[#0F1623] px-1.5 py-0.5 font-mono text-[10px] text-[#8A99B3]">
            ⌘K
          </kbd>
        </button>
        <button
          type="button"
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" })
            router.push("/login")
            router.refresh()
          }}
          className="rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-1.5 text-xs text-[#8A99B3] transition hover:border-[#1B4FD8]/40 hover:text-white"
        >
          Sign out
        </button>
        <div className="flex items-center gap-2 rounded-full border border-[#1A2640] bg-[#131D2E] py-1 pl-1 pr-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4FD8] text-xs font-semibold text-white">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-medium text-white">
              {user?.name ?? "Loading…"}
            </div>
            <div className="text-[11px] text-[#8A99B3]">{user?.role ?? ""}</div>
          </div>
        </div>
      </div>
    </header>
  )
}
