-- =====================================================================
-- Vyantric API - skema awal
-- Tabel katalog (read-only, diisi seeder dari VYANTRIC General Deck)
-- + tabel assessments (data transaksional dari form website)
-- =====================================================================

CREATE TABLE company_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  category TEXT NOT NULL,
  services_summary TEXT NOT NULL,
  badges TEXT NOT NULL,                 -- JSON array
  positioning TEXT NOT NULL,
  about TEXT NOT NULL,
  mission TEXT NOT NULL,
  ownership_statement TEXT NOT NULL,
  technology_statement TEXT NOT NULL,
  ideal_client TEXT NOT NULL
);

CREATE TABLE contacts (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('person','office')),
  name TEXT NOT NULL,
  organization TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE pillars (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  description TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE services (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  summary TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE differentiators (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
  description TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

-- Narasi "The Shift / Attack Surface / The Cost / The Gap"
CREATE TABLE insights (
  id INTEGER PRIMARY KEY,
  section TEXT NOT NULL CHECK (section IN ('shift','attack_surface','cost','gap')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  highlight TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE statistics (
  id INTEGER PRIMARY KEY, stat_value TEXT NOT NULL, label TEXT NOT NULL,
  source TEXT NOT NULL, source_year INTEGER NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE frameworks (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT NOT NULL,
  framework_group TEXT NOT NULL CHECK (framework_group IN ('security_governance','threat_data_sector')),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE framework_mappings (
  id INTEGER PRIMARY KEY, deliverable TEXT NOT NULL, iso_nist_evidence TEXT NOT NULL,
  other_framework_evidence TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

-- Siklus 6 tahap & alur insiden 10 langkah
CREATE TABLE security_cycle_stages (
  id INTEGER PRIMARY KEY, step INTEGER NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT NOT NULL
);
CREATE TABLE incident_workflow_steps (
  id INTEGER PRIMARY KEY, step INTEGER NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT NOT NULL
);
CREATE TABLE deliverables (
  id INTEGER PRIMARY KEY, scope TEXT NOT NULL CHECK (scope IN ('per_case','per_period')),
  name TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE deployment_models (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  operated_by TEXT NOT NULL, description TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

-- Paket, add-on, ketentuan biaya
CREATE TABLE packages (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  target_audience TEXT NOT NULL,
  inherits_from TEXT REFERENCES packages(slug),
  endpoint_limit INTEGER,               -- NULL = tanpa batas / per scope
  log_source_limit INTEGER,             -- NULL = per scope
  packet_capture_retention_days INTEGER,-- NULL = sesuai kontrak
  limits_note TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE package_features (
  id INTEGER PRIMARY KEY,
  package_id INTEGER NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE add_ons (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  billing_basis TEXT NOT NULL, applies_when TEXT NOT NULL,
  surcharge_percent REAL,               -- hanya Additional Site (22)
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE commercial_terms (
  id INTEGER PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('included','billed_separately','not_included','definition')),
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE sla_targets (
  id INTEGER PRIMARY KEY,
  service TEXT NOT NULL,
  measurement TEXT NOT NULL,
  severity TEXT CHECK (severity IN ('low','medium','high')),  -- NULL = berlaku untuk semua severity
  target_text TEXT NOT NULL,
  target_value REAL,
  unit TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE onboarding_phases (
  id INTEGER PRIMARY KEY, step INTEGER NOT NULL UNIQUE, name TEXT NOT NULL,
  day_start INTEGER NOT NULL, day_end INTEGER NOT NULL, activities TEXT NOT NULL  -- JSON array
);
CREATE TABLE assessment_scope_steps (
  id INTEGER PRIMARY KEY, step INTEGER NOT NULL UNIQUE, name TEXT NOT NULL
);
CREATE TABLE success_metrics (
  id INTEGER PRIMARY KEY, category TEXT NOT NULL, name TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE industries (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  description TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE scenarios (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL,
  industry_id INTEGER REFERENCES industries(id),
  problem TEXT NOT NULL, solution TEXT NOT NULL, result TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE soc_comparisons (
  id INTEGER PRIMARY KEY, aspect TEXT NOT NULL, internal_soc TEXT NOT NULL,
  vyantric TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0
);

-- Referensi teknis (appendix)
CREATE TABLE architecture_layers (
  id INTEGER PRIMARY KEY, step INTEGER NOT NULL UNIQUE, name TEXT NOT NULL, description TEXT NOT NULL
);
CREATE TABLE data_sources (
  id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('telemetry','integration')),
  name TEXT NOT NULL, description TEXT, sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE roadmap_phases (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, month_start INTEGER NOT NULL,
  month_end INTEGER NOT NULL, items TEXT NOT NULL  -- JSON array
);

-- Catatan/disclaimer resmi dari deck (ditampilkan sebagai meta.note)
CREATE TABLE site_notes (note_key TEXT PRIMARY KEY, body TEXT NOT NULL);

-- =====================================================================
-- Data transaksional: permintaan Cyber Resilience Assessment / konsultasi
-- =====================================================================
CREATE TABLE assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company_name TEXT NOT NULL,
  job_title TEXT,
  industry TEXT NOT NULL,
  endpoint_count INTEGER NOT NULL CHECK (endpoint_count > 0),
  site_count INTEGER NOT NULL DEFAULT 1 CHECK (site_count > 0),
  interested_package TEXT NOT NULL DEFAULT 'not_sure',
  deployment_model TEXT,
  message TEXT NOT NULL,
  privacy_consent INTEGER NOT NULL CHECK (privacy_consent IN (0,1)),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','scheduled','closed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_assessments_created_at ON assessments(created_at);
CREATE INDEX idx_assessments_email ON assessments(email);
CREATE INDEX idx_assessments_status ON assessments(status);
