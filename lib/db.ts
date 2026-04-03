import { neon } from "@neondatabase/serverless"

export type NeonSql = ReturnType<typeof neon>

let cached: NeonSql | null | undefined

/**
 * Neon SQL client when `DATABASE_URL` is set (server-side only).
 * Do not use `NEXT_PUBLIC_` for database URLs.
 */
export function getDb(): NeonSql | null {
  if (cached !== undefined) return cached
  const url = process.env.DATABASE_URL?.trim()
  if (!url) {
    cached = null
    return null
  }
  cached = neon(url)
  return cached
}

export function requireDb(): NeonSql {
  const db = getDb()
  if (!db) {
    throw new Error("DATABASE_URL is not set")
  }
  return db
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim())
}
