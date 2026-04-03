# MV Network CRM

Internal CRM for a venture capital firm’s corporate partner network team, styled for the **Moderne Ventures** palette (deep navy surfaces, Inter typography, electric blue accents).

## Stack

- **Next.js** (App Router; this repo ships with Next 16 — patterns match Next 14)
- **TypeScript**, **Tailwind CSS v4**
- **@dnd-kit** (pipeline Kanban), **recharts** (team analytics), **Framer Motion** (drawers, modals, page fade-in), **sonner** (toasts), **lucide-react** (icons)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you’ll be redirected to `/login`. CRM data (partners, contacts, pipeline, team leads) is loaded from **Neon** via `/api/crm/*` when `DATABASE_URL` is set; seed data for local dev lives in `scripts/seed-source.ts` (`npm run db:seed`).

### Deploy (Vercel + Neon)

Step-by-step production setup: **[docs/deploy-vercel-neon.md](docs/deploy-vercel-neon.md)** (schema, seed, env vars, domain, smoke tests).

### Login

The app now starts at `/login`. Successful login sets an HTTP-only auth cookie and grants access to `/dashboard`, `/pipeline`, `/explorer`, `/team`, and `/settings`.

Set **both** `CRM_LOGIN_EMAIL` and `CRM_LOGIN_PASSWORD` in `.env.local` for a fixed login (restart `npm run dev` after editing). If either is unset, the app falls back to accepting **any** non-empty email/password for local dev.

Also set `CRM_USER_*` for the profile returned by `/api/crm/me` (see `.env.local.example`).

## Environment (optional API)

Copy `.env.local.example` to `.env.local` and set **server-only** variables (no `NEXT_PUBLIC_*` — those would ship to the browser):

- `RE_API_BASE_URL` — upstream API origin  
- `RE_API_KEY` — optional; sent as `Authorization: Bearer …` from the **server** when calling `/api/proxy`

The UI calls same-origin `/api/proxy` and `/api/re/config`; credentials never live in client JavaScript.

If `RE_API_BASE_URL` is unset, RE API–backed helpers in `lib/api.ts` return empty results or skip upstream calls.

### Thesis Driven enrichment (pipeline)

Opening a pipeline row in the **drawer** loads **“Contacts from Thesis Driven”** for that row’s **company name**. The app calls `GET /api/re/td/contacts?company=…`, which performs a server-side `GET` to:

`{RE_API_BASE_URL}{RE_TD_BY_COMPANY_PATH}?{RE_TD_COMPANY_QUERY_PARAM}=…`

Defaults: path `/contacts/by-company`, query param `name` (same as `searchByCompanyName` in `lib/api.ts`). Override with `RE_TD_BY_COMPANY_PATH` and `RE_TD_COMPANY_QUERY_PARAM` if your Thesis Driven API uses different URLs. The response is normalized from common JSON shapes (arrays or `{ contacts | data | results }`, flexible field names for name, title, email, LinkedIn, tags).

### Neon database

1. Add `DATABASE_URL` to `.env.local` (use the **pooled** connection string from the Neon dashboard if you use serverless).
2. Run `db/schema.sql` once in the Neon SQL Editor (or `psql "$DATABASE_URL" -f db/schema.sql`).
3. Seed data: `npm run db:seed`
4. In the app, **Settings → Test database connection** hits `GET /api/db/health`.

The pipeline and CRM views read and write through `/api/crm/*` backed by Postgres.

### CRM user (profile)

For `GET /api/crm/me` and the header/settings profile, set server env (e.g. in `.env.local`): `CRM_USER_NAME`, `CRM_USER_EMAIL`, `CRM_USER_ROLE` (`Analyst` | `Manager` | `Admin`), `CRM_USER_SPECIALIZATIONS` (comma-separated sector list), and optionally `CRM_USER_ID`.

## Routes

| Path          | Description        |
| ------------- | ----------------- |
| `/dashboard`  | KPIs, team table, net-new list, activity |
| `/pipeline`   | Kanban / table, filters, suggestions, drawer |
| `/explorer`   | Search, filters, company groups, gap analysis |
| `/team`       | Lead cards, master table, charts (`?lead=` deep link) |
| `/settings`   | Profile, specializations, defaults, API test, admin team table |

**Command palette:** `⌘K` (jump pages / search contacts).

## Project layout

- `lib/types.ts` — domain models  
- `scripts/seed-source.ts` — seed rows for `npm run db:seed`  
- `lib/api.ts` — RE API helpers (proxy / config)  
- `app/api/proxy/route.ts` — server-side proxy to your API (uses `RE_*` env)  
- `app/api/re/config/route.ts` — returns `{ configured }` so the client knows if the backend is wired (no secrets)  
- `lib/re-env.ts` — reads `RE_API_BASE_URL` / `RE_API_KEY` on the server only  
- `lib/db.ts` — Neon serverless client from `DATABASE_URL`  
- `db/schema.sql` — Postgres tables for CRM entities  
- `scripts/seed-database.ts` — loads mock data into Neon (`npm run db:seed`)  
- `components/crm/*` — CRM UI (shell, drawer, explorer, charts, etc.)  
- `contexts/crm-data-context.tsx` — profile + team leads from `/api/crm/*`  
- `contexts/pipeline-context.tsx` — pipeline from `/api/crm/pipeline`
