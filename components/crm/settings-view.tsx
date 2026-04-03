"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useCrmData } from "@/contexts/crm-data-context"
import type { Sector } from "@/lib/types"

const SECTORS: Sector[] = [
  "Homebuilders",
  "Commercial RE",
  "Sustainability",
  "Multifamily",
  "Industrial",
  "Finance",
  "Insurance",
]

const LS_SPECS = "mv-crm-specializations"
const LS_DEFAULT_SECTOR = "mv-crm-default-sector"
const LS_DEFAULT_GEO = "mv-crm-default-geo"

function readString(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

function SettingsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-40 rounded-xl bg-[#0F1623]" />
      ))}
    </div>
  )
}

export function SettingsView() {
  const router = useRouter()
  const { user, teamLeads, loading } = useCrmData()
  const [specNonce, setSpecNonce] = useState(0)
  const [specDraft, setSpecDraft] = useState<Sector[] | null>(null)
  const [leadInactive, setLeadInactive] = useState<Record<string, boolean>>({})
  const [defSector, setDefSector] = useState(() =>
    readString(LS_DEFAULT_SECTOR, "All"),
  )
  const [defGeo, setDefGeo] = useState(() => readString(LS_DEFAULT_GEO, ""))
  const baseSpecs = useMemo((): Sector[] | null => {
    if (!user) return null
    if (typeof window === "undefined") return [...user.specializationSectors]
    void specNonce
    try {
      const s = localStorage.getItem(LS_SPECS)
      if (s) return JSON.parse(s) as Sector[]
    } catch {
      /* ignore */
    }
    return [...user.specializationSectors]
  }, [user, specNonce])

  const specs = specDraft ?? baseSpecs ?? []

  const leads = useMemo(
    () =>
      (teamLeads ?? []).map((t) => ({
        id: t.id,
        name: t.name,
        email: t.email,
        pipelineCount: t.pipelineCount,
        active: leadInactive[t.id] !== true,
      })),
    [teamLeads, leadInactive],
  )

  const isAdmin = user?.role === "Admin"

  if (loading || !user || baseSpecs === null) return <SettingsSkeleton />

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="sr-only">Settings</h1>
        <p className="text-sm text-[#8A99B3]">
          Profile, defaults, and integrations for MV Network CRM.
        </p>
      </div>

      <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
        <h3 className="text-sm font-semibold text-white">My Profile</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#8A99B3]">Name</dt>
            <dd className="text-right text-white">{user.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#8A99B3]">Email</dt>
            <dd className="text-right text-white">{user.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#8A99B3]">Role</dt>
            <dd className="text-right text-white">{user.role}</dd>
          </div>
        </dl>
        <div className="mt-5 border-t border-[#1A2640] pt-4">
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" })
              router.push("/login")
              router.refresh()
            }}
            className="rounded-lg border border-[#1A2640] bg-[#131D2E] px-4 py-2 text-xs font-medium text-[#8A99B3] transition hover:border-[#DC2626]/40 hover:text-red-400"
          >
            Sign out
          </button>
          <p className="mt-2 text-[11px] text-[#8A99B3]">
            Ends this session and returns you to the login screen.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
        <h3 className="text-sm font-semibold text-white">My Specializations</h3>
        <p className="mt-1 text-xs text-[#8A99B3]">
          Used to prioritize routing suggestions in pipeline.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SECTORS.map((s) => {
            const on = specs.includes(s)
            return (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setSpecDraft((prev) => {
                    const cur = prev ?? baseSpecs ?? []
                    return on ? cur.filter((x) => x !== s) : [...cur, s]
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  on
                    ? "border-[#1B4FD8] bg-[rgba(27,79,216,0.15)] text-white"
                    : "border-[#1A2640] text-[#8A99B3] hover:text-white"
                }`}
              >
                {s}
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(LS_SPECS, JSON.stringify(specs))
            setSpecNonce((n) => n + 1)
            setSpecDraft(null)
            toast.success("Specializations saved")
          }}
          className="mt-4 rounded-lg bg-[#1B4FD8] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
        >
          Save
        </button>
      </section>

      <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
        <h3 className="text-sm font-semibold text-white">Default Filters</h3>
        <p className="mt-1 text-xs text-[#8A99B3]">
          Applied when you open Network Explorer (stored locally).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-[#8A99B3]">Default sector</label>
            <select
              value={defSector}
              onChange={(e) => setDefSector(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
            >
              <option value="All">All sectors</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#8A99B3]">Default geography</label>
            <input
              value={defGeo}
              onChange={(e) => setDefGeo(e.target.value)}
              placeholder="e.g. United States"
              className="mt-1 w-full rounded-lg border border-[#1A2640] bg-[#131D2E] px-3 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-[#1B4FD8]/40"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem(LS_DEFAULT_SECTOR, defSector)
            localStorage.setItem(LS_DEFAULT_GEO, defGeo)
            toast.success("Default filters saved")
          }}
          className="mt-4 rounded-lg bg-[#1B4FD8] px-4 py-2 text-xs font-medium text-white hover:bg-[#2563EB]"
        >
          Save defaults
        </button>
      </section>

      {isAdmin ? (
        <section className="rounded-xl border border-[#1A2640] bg-[#0F1623] p-5 shadow-[0_1px_0_rgba(255,255,255,0.04)]">
          <h3 className="text-sm font-semibold text-white">Team Management</h3>
          <p className="mt-1 text-xs text-[#8A99B3]">
            Admin-only view — toggles are local to this browser session.
          </p>
          <div className="mt-4 overflow-hidden rounded-lg border border-[#1A2640]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#1A2640] bg-[#131D2E]/50 text-xs text-[#8A99B3]">
                <tr>
                  <th className="px-3 py-2 font-medium">Lead</th>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium">Pipeline</th>
                  <th className="px-3 py-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((tl) => (
                  <tr
                    key={tl.id}
                    className="border-b border-[#1A2640]/80 last:border-0"
                  >
                    <td className="px-3 py-2 text-white">{tl.name}</td>
                    <td className="px-3 py-2 text-[#8A99B3]">{tl.email}</td>
                    <td className="px-3 py-2 text-[#8A99B3]">
                      {tl.pipelineCount}
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          toast.message(`Edit ${tl.name} (demo)`)
                        }
                        className="mr-2 text-xs font-medium text-[#1B4FD8] hover:text-[#2563EB]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLeadInactive((prev) => ({
                            ...prev,
                            [tl.id]: !(prev[tl.id] === true),
                          }))
                        }
                        className="text-xs font-medium text-[#DC2626] hover:text-red-400"
                      >
                        {tl.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  )
}
