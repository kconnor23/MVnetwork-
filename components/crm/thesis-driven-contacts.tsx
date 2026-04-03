"use client"

import { FileText, Linkedin, Mail, RefreshCw } from "lucide-react"
import { useEffect, useState } from "react"
import { useCrmData } from "@/contexts/crm-data-context"
import type { TdEnrichedContact } from "@/lib/td-contacts"
import { cn } from "@/lib/utils"

function linkedinHref(url: string): string {
  const u = url.trim()
  if (!u) return "#"
  if (/^https?:\/\//i.test(u)) return u
  return `https://${u.replace(/^\/+/, "")}`
}

export function ThesisDrivenContacts({
  companyName,
  enabled,
}: {
  companyName: string
  enabled: boolean
}) {
  const { teamLeads } = useCrmData()
  const [sendAsId, setSendAsId] = useState<string>("")
  const [contacts, setContacts] = useState<TdEnrichedContact[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [configured, setConfigured] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!enabled || !companyName.trim()) return
    let cancelled = false
    setLoading(true)
    setError(null)
    void (async () => {
      try {
        const res = await fetch(
          `/api/re/td/contacts?company=${encodeURIComponent(companyName.trim())}`,
          { cache: "no-store" },
        )
        const data = (await res.json()) as {
          configured?: boolean
          contacts?: TdEnrichedContact[]
          error?: string
        }
        if (cancelled) return
        setConfigured(data.configured !== false)
        setContacts(Array.isArray(data.contacts) ? data.contacts : [])
        if (data.error) setError(data.error)
      } catch {
        if (!cancelled) {
          setContacts([])
          setError("Could not load Thesis Driven contacts")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [companyName, enabled, refreshKey])

  useEffect(() => {
    if (teamLeads?.length && !sendAsId) {
      setSendAsId(teamLeads[0]!.id)
    }
  }, [teamLeads, sendAsId])

  if (!enabled || !companyName.trim()) return null

  if (!configured) {
    return (
      <div className="rounded-xl border border-[#1A2640] bg-[#131D2E]/40 p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-[#8A99B3]">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          Thesis Driven
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#8A99B3]">
          Set <span className="font-mono text-[#60A5FA]">RE_API_BASE_URL</span>{" "}
          (and optional <span className="font-mono text-[#60A5FA]">RE_API_KEY</span>
          ) on the server to enrich this company from your upstream API.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-[#1A2640] bg-[#080C14]/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A2640]/80 pb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <FileText className="h-4 w-4 shrink-0 text-[#60A5FA]" />
          <span>
            {loading ? "Loading…" : `${contacts.length} Contacts from Thesis Driven`}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {teamLeads && teamLeads.length > 0 ? (
            <label className="flex items-center gap-1.5 text-[10px] text-[#8A99B3]">
              <span className="whitespace-nowrap">Send as</span>
              <select
                value={sendAsId}
                onChange={(e) => setSendAsId(e.target.value)}
                className="max-w-[140px] rounded-md border border-[#1A2640] bg-[#131D2E] px-2 py-1 text-[10px] text-white outline-none"
              >
                {teamLeads.map((tl) => (
                  <option key={tl.id} value={tl.id}>
                    {tl.name.split(" ")[0]}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button
            type="button"
            disabled={loading}
            onClick={() => setRefreshKey((k) => k + 1)}
            className="inline-flex items-center gap-1 rounded-md border border-[#1A2640] bg-[#131D2E] px-2 py-1 text-[10px] font-medium text-[#8A99B3] hover:border-[#1B4FD8]/40 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      {error ? (
        <p className="mt-3 text-xs text-amber-400/90">{error}</p>
      ) : null}

      {!loading && contacts.length === 0 && !error ? (
        <p className="mt-3 text-xs text-[#8A99B3]">
          No contacts returned for &ldquo;{companyName}&rdquo;. Check{" "}
          <span className="font-mono text-[11px] text-[#60A5FA]">
            RE_TD_BY_COMPANY_PATH
          </span>{" "}
          and query param{" "}
          <span className="font-mono text-[11px] text-[#60A5FA]">
            RE_TD_COMPANY_QUERY_PARAM
          </span>{" "}
          if your API uses a different route.
        </p>
      ) : null}

      <ul className="mt-3 max-h-[min(52vh,420px)] space-y-3 overflow-y-auto pr-1">
        {contacts.map((c) => (
          <li
            key={c.id}
            className="rounded-lg border border-[#1A2640]/90 bg-[#0F1623] p-3"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-white">{c.name}</div>
                {c.title ? (
                  <div className="text-xs text-[#8A99B3]">{c.title}</div>
                ) : null}
                <div className="mt-1.5 space-y-0.5 text-xs">
                  {c.email ? (
                    <a
                      href={`mailto:${encodeURIComponent(c.email)}`}
                      className="block truncate text-[#60A5FA] hover:underline"
                    >
                      {c.email}
                    </a>
                  ) : (
                    <span className="text-[#8A99B3]">No email on file</span>
                  )}
                  {c.phone ? (
                    <span className="block text-[#8A99B3]">{c.phone}</span>
                  ) : null}
                  {c.linkedinUrl ? (
                    <a
                      href={linkedinHref(c.linkedinUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-[#60A5FA] hover:underline"
                    >
                      LinkedIn
                    </a>
                  ) : null}
                </div>
                {c.tags.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {c.tags.slice(0, 6).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#1A2640] bg-[#131D2E] px-1.5 py-0.5 text-[9px] font-medium text-[#8A99B3]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex shrink-0 gap-1.5 sm:flex-col">
                {c.email ? (
                  <a
                    href={`mailto:${encodeURIComponent(c.email)}`}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#1A2640] bg-[#131D2E] px-2 py-1.5 text-[10px] font-medium text-white hover:border-[#1B4FD8]/40"
                  >
                    <Mail className="h-3 w-3" />
                    Email
                  </a>
                ) : null}
                {c.linkedinUrl ? (
                  <a
                    href={linkedinHref(c.linkedinUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#1A2640] bg-[#131D2E] px-2 py-1.5 text-[10px] font-medium text-white hover:border-[#1B4FD8]/40"
                  >
                    <Linkedin className="h-3 w-3" />
                    LinkedIn
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
