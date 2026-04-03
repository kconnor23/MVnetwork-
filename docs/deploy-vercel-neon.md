# Deploy to Vercel + Neon

End-to-end steps to put MV Network CRM in production.

## 1. Push code to GitHub

Vercel deploys from a Git repo. Commit and push this project to GitHub (or GitLab / Bitbucket).

## 2. Create the Neon database

1. Go to [Neon](https://neon.tech) and create a project (pick a region close to your Vercel region).
2. Create a **database** (default `neondb` is fine).
3. Copy a connection string:
   - Prefer the **pooled** / **serverless** connection string for `DATABASE_URL` (Neon labels this in the dashboard; it works well with Vercel’s serverless functions).
   - Ensure **`sslmode=require`** is present if Neon shows it.

## 3. Apply the schema (once per database)

**Option A — Neon SQL Editor**

1. Open Neon → **SQL Editor**.
2. Paste the full contents of `db/schema.sql` from this repo.
3. Run it. You should see no errors; tables `team_leads`, `corporate_partners`, `external_contacts`, `pipeline_entries` exist.

**Option B — `psql`**

```bash
psql "$DATABASE_URL" -f db/schema.sql
```

Use the **same** `DATABASE_URL` you will use in Vercel (non-pooled is OK for one-off `psql`; Vercel can still use the pooled URL).

## 4. Seed initial data (first deploy or empty DB)

The seed script **truncates** CRM tables and reloads demo-style data. Use it for an **empty** production DB you are okay initializing; do **not** run it casually on a DB that already has real user data.

On your **machine** (not on Vercel):

1. Set `DATABASE_URL` in `.env.local` to your **production** Neon URL (temporarily), or export it in the shell:

   ```bash
   export DATABASE_URL='postgresql://...'
   ```

2. Run:

   ```bash
   npm run db:seed
   ```

3. Remove or revert the production URL from `.env.local` when done so you don’t accidentally commit it.

Later, real data usually comes from imports or your own admin flows—not repeated seeds.

## 5. Connect Neon to Vercel (recommended)

1. In [Vercel](https://vercel.com), open your team → **Integrations** → find **Neon**.
2. Connect Neon and link it to your Vercel project. This often creates **`DATABASE_URL`** in Vercel automatically for Production (and optionally Preview).

If you prefer manual setup, skip the integration and add **`DATABASE_URL`** yourself in step 6.

## 6. Create the Vercel project

1. **Add New Project** → import your Git repository.
2. **Framework Preset:** Next.js (auto-detected).
3. **Build Command:** `npm run build` (default).
4. **Output:** Next.js default (no custom output directory).
5. **Install Command:** `npm install` (default).

Root directory: leave default unless this app lives in a subfolder of a monorepo.

## 7. Environment variables (Vercel → Project → Settings → Environment Variables)

Add these for **Production** (and **Preview** if you want preview deployments to work the same way).

| Name | Required | Notes |
|------|----------|--------|
| `DATABASE_URL` | Yes (for CRM) | Neon connection string; use pooled/serverless URL for Vercel. |
| `CRM_LOGIN_EMAIL` | Strongly recommended | Login email for `/login`. |
| `CRM_LOGIN_PASSWORD` | Strongly recommended | Strong password; never `NEXT_PUBLIC_*`. |
| `CRM_USER_NAME` | Recommended | Shown in header / settings. |
| `CRM_USER_EMAIL` | Recommended | Usually same as login email. |
| `CRM_USER_ROLE` | Recommended | `Analyst`, `Manager`, or `Admin`. |
| `CRM_USER_SPECIALIZATIONS` | Optional | Comma-separated sectors, e.g. `Multifamily,Commercial RE`. |
| `CRM_USER_ID` | Optional | Stable id string if you need it. |
| `RE_API_BASE_URL` | Optional | Thesis Driven / upstream API origin. |
| `RE_API_KEY` | Optional | Sent as `Bearer` from the server only. |
| `RE_TD_BY_COMPANY_PATH` | Optional | Defaults to `/contacts/by-company`. |
| `RE_TD_COMPANY_QUERY_PARAM` | Optional | Defaults to `name`. |

- Scope: enable **Production** (and **Preview** / **Development** as needed).
- After changing env vars, **Redeploy** (Deployments → ⋮ → Redeploy) so new values load.

## 8. Deploy

1. Click **Deploy**.
2. Wait for the build to finish. Fix any build errors (run `npm run build` locally first if needed).
3. Open the **`.vercel.app`** URL Vercel assigns.

## 9. Smoke test after deploy

1. Open `/login` — you should **not** see a white screen; log in with `CRM_LOGIN_EMAIL` / `CRM_LOGIN_PASSWORD`.
2. **Dashboard** and **Pipeline** should load without “database not configured” if `DATABASE_URL` is correct.
3. Open a pipeline row → drawer → **Thesis Driven** block only works if `RE_API_BASE_URL` (and paths) match your API.
4. **Sign out** (header or Settings) → should return to `/login`.

## 10. Custom domain (optional)

1. Vercel → Project → **Settings** → **Domains**.
2. Add your domain; follow DNS instructions (usually CNAME to `cname.vercel-dns.com` or A records as shown).
3. Wait for DNS + certificate provisioning. Login cookies use **Secure** in production, so the site should be **HTTPS**.

## 11. Ongoing operations

- **Schema changes:** edit `db/schema.sql` (or add migrations), apply in Neon, then deploy app changes.
- **Backups:** enable Neon **backup / PITR** for production.
- **Preview DBs:** for branch previews, consider a separate Neon **branch** and a Preview-only `DATABASE_URL` in Vercel so previews don’t hit production data.
- **Secrets:** rotate `RE_API_KEY` and `CRM_LOGIN_PASSWORD` periodically; never commit `.env.local`.

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| CRM pages empty / 503 from `/api/crm/*` | Missing or wrong `DATABASE_URL`; schema not applied; or DB unreachable from Vercel. |
| Login always fails | `CRM_LOGIN_EMAIL` / `CRM_LOGIN_PASSWORD` not set or typo; redeploy after env changes. |
| Thesis Driven empty | `RE_API_BASE_URL` unset, wrong path/param, or API response shape not matching normalizer (see `lib/td-contacts.ts`). |
| Build fails on Vercel | Run `npm run build` locally; fix TypeScript/ESLint errors. |
