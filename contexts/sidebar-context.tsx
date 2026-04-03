"use client"

import { createContext, useContext, useMemo, useState } from "react"

type SidebarContextValue = {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  toggle: () => void
}

const SidebarContext = createContext<SidebarContextValue | null>(null)

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const value = useMemo(
    () => ({
      collapsed,
      setCollapsed,
      toggle: () => setCollapsed((c) => !c),
    }),
    [collapsed],
  )
  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  )
}

export function useSidebarLayout() {
  const ctx = useContext(SidebarContext)
  if (!ctx)
    throw new Error("useSidebarLayout must be used within SidebarProvider")
  return ctx
}
