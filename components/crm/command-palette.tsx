"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Network,
  Search,
  Settings,
  Users,
  Workflow,
} from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { useCrmData } from "@/contexts/crm-data-context"
import type { CorporatePartner, ExternalContact } from "@/lib/types"
const pages = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/pipeline", label: "My Pipeline", icon: Workflow },
  { href: "/explorer", label: "Network Explorer", icon: Network },
  { href: "/team", label: "Team View", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
]

const RECENT_KEY = "mv-crm-command-recent"

function loadRecent(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

function saveRecent(href: string) {
  const prev = loadRecent().filter((x) => x !== href)
  const next = [href, ...prev].slice(0, 5)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

export function CommandPalette() {
  const router = useRouter()
  const { user } = useCrmData()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [searchHits, setSearchHits] = useState<{
    partners: CorporatePartner[]
    external: ExternalContact[]
  }>({ partners: [], external: [] })

  const recent = useMemo(() => (open ? loadRecent() : []), [open])

  const close = useCallback(() => {
    setOpen(false)
    setQ("")
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === "Escape") close()
    }
    const onCustom = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener("mv-open-command", onCustom)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("mv-open-command", onCustom)
    }
  }, [close])

  const ql = q.trim().toLowerCase()

  useEffect(() => {
    if (!open || !ql) return
    const ac = new AbortController()
    fetch(`/api/crm/search?q=${encodeURIComponent(ql)}`, {
      signal: ac.signal,
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : { partners: [], external: [] }))
      .then((d: { partners?: CorporatePartner[]; external?: ExternalContact[] }) =>
        setSearchHits({
          partners: d.partners ?? [],
          external: d.external ?? [],
        }),
      )
      .catch(() => setSearchHits({ partners: [], external: [] }))
    return () => ac.abort()
  }, [open, ql])

  const pageHits = useMemo(() => {
    if (!ql) return pages
    return pages.filter((p) => p.label.toLowerCase().includes(ql))
  }, [ql])

  const contactHits = useMemo(() => {
    if (!ql) return []
    if (!open) return []
    const fromExt = searchHits.external.map((c) => ({
      key: `e:${c.id}`,
      name: c.name,
      company: c.company,
      title: c.title,
      email: c.email,
    }))
    const fromCp = searchHits.partners.map((p) => ({
      key: `p:${p.id}`,
      name: p.name,
      company: p.company,
      title: p.title,
      email: p.email,
    }))
    return [...fromExt, ...fromCp].slice(0, 8)
  }, [ql, open, searchHits])

  function go(href: string) {
    saveRecent(href)
    router.push(href)
    close()
  }

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            className="fixed inset-0 z-[100] bg-black/70"
            aria-label="Close command palette"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.div
            role="dialog"
            aria-label="Command palette"
            className="fixed left-1/2 top-[12vh] z-[101] w-[min(100%-24px,520px)] -translate-x-1/2 overflow-hidden rounded-xl border border-[#1A2640] bg-[#0F1623] shadow-2xl"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex items-center gap-2 border-b border-[#1A2640] px-3 py-2">
              <Search className="h-4 w-4 text-[#8A99B3]" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search contacts or jump to a page…"
                className="h-10 flex-1 bg-transparent text-sm text-white placeholder:text-[#8A99B3] outline-none"
              />
              <kbd className="hidden rounded border border-[#1A2640] bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#8A99B3] sm:inline">
                esc
              </kbd>
            </div>
            <div className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
              {!ql && recent.length > 0 ? (
                <div className="mb-3">
                  <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-[#8A99B3]">
                    Recent
                  </div>
                  {recent.map((href) => {
                    const p = pages.find((x) => x.href === href)
                    if (!p) return null
                    const Icon = p.icon
                    return (
                      <button
                        key={href}
                        type="button"
                        onClick={() => go(href)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-white hover:bg-[#131D2E]"
                      >
                        <Icon className="h-4 w-4 text-[#8A99B3]" />
                        {p.label}
                      </button>
                    )
                  })}
                </div>
              ) : null}

              <div className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-[#8A99B3]">
                Pages
              </div>
              {pageHits.map((p) => {
                const Icon = p.icon
                return (
                  <button
                    key={p.href}
                    type="button"
                    onClick={() => go(p.href)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-white hover:bg-[#131D2E]"
                  >
                    <Icon className="h-4 w-4 text-[#8A99B3]" />
                    {p.label}
                  </button>
                )
              })}

              {contactHits.length > 0 ? (
                <>
                  <div className="mt-3 px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-[#8A99B3]">
                    Contacts
                  </div>
                  {contactHits.map((c) => (
                    <div
                      key={c.key}
                      className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 hover:bg-[#131D2E]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm text-white">
                          {c.name}
                        </div>
                        <div className="truncate text-xs text-[#8A99B3]">
                          {c.company} · {c.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => go("/pipeline")}
                        className="shrink-0 rounded-lg bg-[#1B4FD8] px-2 py-1 text-xs font-medium text-white hover:bg-[#2563EB]"
                      >
                        Pipeline
                      </button>
                    </div>
                  ))}
                </>
              ) : null}

              {ql && pageHits.length === 0 && contactHits.length === 0 ? (
                <div className="px-2 py-8 text-center text-sm text-[#8A99B3]">
                  No matches for &ldquo;{q}&rdquo;
                </div>
              ) : null}
            </div>
            <div className="border-t border-[#1A2640] px-3 py-2 text-[11px] text-[#8A99B3]">
              Signed in as {user?.email ?? "—"}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}
