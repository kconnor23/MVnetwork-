/**
 * Server-only real-estate API settings (set in `.env.local` / deployment env).
 * Do not prefix with NEXT_PUBLIC — that would expose values to the browser bundle.
 */
export function getReApiBaseUrl(): string | undefined {
  return process.env.RE_API_BASE_URL?.trim() || undefined
}

export function getReApiKey(): string | undefined {
  return process.env.RE_API_KEY?.trim() || undefined
}

export function isReApiConfigured(): boolean {
  return Boolean(getReApiBaseUrl())
}
