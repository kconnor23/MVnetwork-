import type { CurrentUser, Sector } from "./types"

/** Profile for the signed-in CRM user — set via environment (no mock objects). */
export function getCurrentUser(): CurrentUser {
  const raw = process.env.CRM_USER_SPECIALIZATIONS ?? ""
  const specializationSectors = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean) as Sector[]

  return {
    id: process.env.CRM_USER_ID ?? "user-1",
    name: process.env.CRM_USER_NAME ?? "User",
    email: process.env.CRM_USER_EMAIL ?? "user@example.com",
    role: (process.env.CRM_USER_ROLE as CurrentUser["role"]) ?? "Manager",
    specializationSectors:
      specializationSectors.length > 0
        ? specializationSectors
        : (["Multifamily"] as Sector[]),
  }
}
