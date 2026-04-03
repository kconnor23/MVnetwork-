-- MV Network CRM — run once against your Neon database (SQL Editor or psql).
-- psql "$DATABASE_URL" -f db/schema.sql

CREATE TABLE IF NOT EXISTS team_leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  initials TEXT NOT NULL,
  specializations TEXT[] NOT NULL DEFAULT '{}',
  pipeline_count INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS corporate_partners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  title TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  sector TEXT NOT NULL,
  status TEXT NOT NULL,
  assigned_team_lead_id TEXT NOT NULL REFERENCES team_leads (id) ON DELETE CASCADE,
  notes TEXT NOT NULL DEFAULT '',
  date_added DATE NOT NULL,
  last_contact TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_corporate_partners_sector ON corporate_partners (sector);
CREATE INDEX IF NOT EXISTS idx_corporate_partners_company ON corporate_partners (company);

CREATE TABLE IF NOT EXISTS external_contacts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  company TEXT NOT NULL,
  title TEXT NOT NULL,
  email TEXT NOT NULL,
  sector TEXT NOT NULL,
  company_size TEXT NOT NULL,
  geography TEXT NOT NULL,
  is_in_our_network BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_external_contacts_sector ON external_contacts (sector);
CREATE INDEX IF NOT EXISTS idx_external_contacts_company ON external_contacts (company);

CREATE TABLE IF NOT EXISTS pipeline_entries (
  id TEXT PRIMARY KEY,
  contact TEXT NOT NULL,
  team_lead_id TEXT NOT NULL REFERENCES team_leads (id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  priority TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pipeline_team_lead ON pipeline_entries (team_lead_id);
CREATE INDEX IF NOT EXISTS idx_pipeline_status ON pipeline_entries (status);
