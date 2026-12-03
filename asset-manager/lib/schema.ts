// Data model inspired by classic IT asset-management tools: assets belong to a
// model (which belongs to a category), carry a status label, and are either
// checked out to a person (deployed) or sitting at a location.

export const SCHEMA = /* sql */ `
CREATE TABLE IF NOT EXISTS app_users (
  id            INTEGER PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS locations (
  id      INTEGER PRIMARY KEY,
  name    TEXT NOT NULL UNIQUE COLLATE NOCASE,
  address TEXT,
  notes   TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE COLLATE NOCASE
);

CREATE TABLE IF NOT EXISTS models (
  id           INTEGER PRIMARY KEY,
  name         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  manufacturer TEXT,
  category_id  INTEGER REFERENCES categories(id),
  eol_months   INTEGER NOT NULL DEFAULT 48
);

CREATE TABLE IF NOT EXISTS status_labels (
  id    INTEGER PRIMARY KEY,
  name  TEXT NOT NULL UNIQUE COLLATE NOCASE,
  type  TEXT NOT NULL DEFAULT 'pending'
        CHECK (type IN ('deployable', 'pending', 'undeployable', 'archived')),
  color TEXT NOT NULL DEFAULT '#64748b'
);

CREATE TABLE IF NOT EXISTS people (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  name_key    TEXT NOT NULL UNIQUE,
  email       TEXT,
  department  TEXT,
  location_id INTEGER REFERENCES locations(id),
  notes       TEXT,
  active      INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assets (
  id             INTEGER PRIMARY KEY,
  asset_tag      TEXT UNIQUE,
  erp_number     TEXT,
  serial         TEXT UNIQUE COLLATE NOCASE,
  name           TEXT NOT NULL,
  model_id       INTEGER REFERENCES models(id),
  status_id      INTEGER NOT NULL REFERENCES status_labels(id),
  person_id      INTEGER REFERENCES people(id),
  location_id    INTEGER REFERENCES locations(id),
  purchase_date  TEXT,
  purchase_cost  REAL,
  book_value     REAL,
  business_unit  TEXT,
  fund           TEXT,
  cost_center    TEXT,
  project        TEXT,
  acn_signed     INTEGER NOT NULL DEFAULT 0,
  notes          TEXT,
  custodian_raw  TEXT,
  last_audit_at  TEXT,
  last_audit_by  TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status_id);
CREATE INDEX IF NOT EXISTS idx_assets_person ON assets(person_id);
CREATE INDEX IF NOT EXISTS idx_assets_model  ON assets(model_id);

CREATE TABLE IF NOT EXISTS activity (
  id         INTEGER PRIMARY KEY,
  asset_id   INTEGER REFERENCES assets(id) ON DELETE CASCADE,
  person_id  INTEGER REFERENCES people(id),
  action     TEXT NOT NULL,
  note       TEXT,
  actor      TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_activity_asset ON activity(asset_id);
`;

export type StatusType = "deployable" | "pending" | "undeployable" | "archived";

export const DEFAULT_STATUS_LABELS: { name: string; type: StatusType; color: string }[] = [
  { name: "Ready to Deploy", type: "deployable", color: "#16a34a" },
  { name: "Pending Verification", type: "pending", color: "#d97706" },
  { name: "Out for Diagnosis", type: "pending", color: "#f59e0b" },
  { name: "Damaged", type: "undeployable", color: "#dc2626" },
  { name: "Lost / Stolen", type: "undeployable", color: "#7f1d1d" },
  { name: "Obsolete", type: "archived", color: "#6b7280" },
  { name: "Disposed", type: "archived", color: "#374151" },
];

export const DEFAULT_LOCATIONS = ["ICT Office", "ICT Warehouse", "Maputo Office", "Pemba Sub-Office"];
export const DEFAULT_CATEGORIES = ["Laptop", "Desktop", "Monitor", "Printer", "Mobile Phone", "Other"];
