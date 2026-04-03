"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Network,
  Settings,
  Users,
  Workflow,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebarLayout } from "@/contexts/sidebar-context"

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pipeline", label: "My Pipeline", icon: Workflow },
  { href: "/explorer", label: "Network Explorer", icon: Network },
  { href: "/team", label: "Team View", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()
  const { collapsed, toggle } = useSidebarLayout()

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-[#1A2640] bg-[#080C14] transition-[width] duration-200",
        collapsed ? "w-16" : "w-[240px]",
      )}
    >
      <div className="flex h-16 items-center border-b border-[#1A2640] px-3">
        <Link href="/dashboard" className="min-w-0 flex-1 px-1">
          {!collapsed ? (
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-tight text-white">
                MV
              </span>
              <span className="text-xs text-[#8A99B3]">Network CRM</span>
            </div>
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#131D2E] text-sm font-bold text-white">
              MV
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={toggle}
          className="rounded-lg p-2 text-[#8A99B3] hover:bg-[#131D2E] hover:text-white"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition",
                active
                  ? "border-l-2 border-[#1B4FD8] bg-[#131D2E] text-white"
                  : "border-l-2 border-transparent text-[#8A99B3] hover:bg-[#131D2E]/60 hover:text-white",
                collapsed && "justify-center px-2",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {!collapsed ? (
                <span className="truncate font-medium">{item.label}</span>
              ) : null}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
