"use client"

import { AppHeader } from "@/components/crm/app-header"
import { AppSidebar } from "@/components/crm/app-sidebar"
import { CommandPalette } from "@/components/crm/command-palette"
import { PageTransition } from "@/components/crm/page-transition"
import { useSidebarLayout } from "@/contexts/sidebar-context"
import { cn } from "@/lib/utils"

export function CrmShell({
  title,
  children,
  mainClassName,
}: {
  title: string
  children: React.ReactNode
  mainClassName?: string
}) {
  const { collapsed } = useSidebarLayout()

  return (
    <div className="min-h-screen bg-[#080C14] text-sm text-white">
      <AppSidebar />
      <div className={cn("transition-[padding] duration-200", collapsed ? "pl-16" : "pl-[240px]")}>
        <AppHeader title={title} />
        <main
          className={cn(
            "min-h-[calc(100vh-4rem)] overflow-x-auto px-4 py-6 sm:px-6 lg:px-8",
            mainClassName,
          )}
        >
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <CommandPalette />
    </div>
  )
}
