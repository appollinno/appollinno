import "server-only";
import type { SQLInputValue } from "node:sqlite";
import { db } from "./db";
import type { StatusType } from "./schema";

export type AssetRow = {
  id: number;
  asset_tag: string | null;
  erp_number: string | null;
  serial: string | null;
  name: string;
  model: string | null;
  manufacturer: string | null;
  category: string | null;
  status: string;
  status_type: StatusType;
  status_color: string;
  person_id: number | null;
  person: string | null;
  location_id: number | null;
  location: string | null;
  purchase_date: string | null;
  purchase_cost: number | null;
  book_value: number | null;
  age_years: number | null;
  eol_months: number | null;
  acn_signed: number;
  last_audit_at: string | null;
  last_audit_by: string | null;
  updated_at: string;
};

const ASSET_SELECT = /* sql */ `
  SELECT a.id, a.asset_tag, a.erp_number, a.serial, a.name,
         m.name AS model, m.manufacturer, c.name AS category,
         s.name AS status, s.type AS status_type, s.color AS status_color,
         a.person_id, p.name AS person, a.location_id, l.name AS location,
         a.purchase_date, a.purchase_cost, a.book_value,
         CASE WHEN a.purchase_date IS NULL THEN NULL
              ELSE ROUND((julianday('now') - julianday(a.purchase_date)) / 365.25, 1) END AS age_years,
         m.eol_months, a.acn_signed, a.last_audit_at, a.last_audit_by, a.updated_at
  FROM assets a
  JOIN status_labels s ON s.id = a.status_id
  LEFT JOIN models m ON m.id = a.model_id
  LEFT JOIN categories c ON c.id = m.category_id
  LEFT JOIN people p ON p.id = a.person_id
  LEFT JOIN locations l ON l.id = a.location_id
`;

export const VIEWS = {
  deployed: { label: "Atribuídos", where: "a.person_id IS NOT NULL AND s.type = 'deployable'" },
  ready: { label: "Prontos a atribuir", where: "a.person_id IS NULL AND s.type = 'deployable'" },
  pending: { label: "Pendentes", where: "s.type = 'pending'" },
  undeployable: { label: "Não utilizáveis", where: "s.type = 'undeployable'" },
  archived: { label: "Arquivados", where: "s.type = 'archived'" },
  replacement: {
    label: "Para substituição",
    where:
      "s.type <> 'archived' AND a.purchase_date IS NOT NULL AND (julianday('now') - julianday(a.purchase_date)) / 30.44 >= COALESCE(m.eol_months, 48)",
  },
  noacn: {
    label: "Sem ACN assinado",
    where: "a.person_id IS NOT NULL AND s.type = 'deployable' AND a.acn_signed = 0",
  },
} as const;
export type ViewKey = keyof typeof VIEWS;

const SORTS: Record<string, string> = {
  tag: "a.asset_tag",
  name: "a.name",
  serial: "a.serial",
  status: "s.name",
  person: "p.name",
  location: "l.name",
  date: "a.purchase_date",
  cost: "a.purchase_cost",
  nbv: "a.book_value",
  updated: "a.updated_at",
};

export type AssetFilters = {
  q?: string;
  view?: string;
  status?: string;
  model?: string;
  location?: string;
  person?: string;
  category?: string;
  sort?: string;
  dir?: string;
  page?: number;
  perPage?: number;
};

function buildWhere(f: AssetFilters): { sql: string; params: SQLInputValue[] } {
  const where: string[] = [];
  const params: SQLInputValue[] = [];
  if (f.q) {
    where.push(
      "(a.asset_tag LIKE ? OR a.serial LIKE ? OR a.name LIKE ? OR a.erp_number LIKE ? OR p.name LIKE ? OR m.name LIKE ? OR a.notes LIKE ?)",
    );
    const like = `%${f.q}%`;
    params.push(like, like, like, like, like, like, like);
  }
  if (f.view && f.view in VIEWS) where.push(VIEWS[f.view as ViewKey].where);
  for (const [key, col] of [
    ["status", "a.status_id"],
    ["model", "a.model_id"],
    ["location", "a.location_id"],
    ["person", "a.person_id"],
    ["category", "m.category_id"],
  ] as const) {
    const v = Number(f[key]);
    if (f[key] && Number.isInteger(v)) {
      where.push(`${col} = ?`);
      params.push(v);
    }
  }
  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", params };
}

export function listAssets(f: AssetFilters) {
  const { sql, params } = buildWhere(f);
  const sortCol = SORTS[f.sort ?? ""] ?? "a.updated_at";
  const dir = f.dir === "asc" ? "ASC" : "DESC";
  const perPage = Math.min(Math.max(f.perPage ?? 25, 1), 500);
  const page = Math.max(f.page ?? 1, 1);
  const conn = db();
  const total = (
    conn
      .prepare(
        `SELECT COUNT(*) AS n FROM assets a JOIN status_labels s ON s.id = a.status_id
         LEFT JOIN models m ON m.id = a.model_id LEFT JOIN people p ON p.id = a.person_id ${sql}`,
      )
      .get(...params) as { n: number }
  ).n;
  const rows = conn
    .prepare(`${ASSET_SELECT} ${sql} ORDER BY ${sortCol} IS NULL, ${sortCol} ${dir}, a.id LIMIT ? OFFSET ?`)
    .all(...params, perPage, (page - 1) * perPage) as AssetRow[];
  return { rows, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export function allAssetsForExport(f: AssetFilters) {
  const { sql, params } = buildWhere(f);
  return db()
    .prepare(`${ASSET_SELECT} ${sql} ORDER BY a.asset_tag`)
    .all(...params) as AssetRow[];
}

export type AssetDetail = AssetRow & {
  business_unit: string | null;
  fund: string | null;
  cost_center: string | null;
  project: string | null;
  notes: string | null;
  custodian_raw: string | null;
  model_id: number | null;
  status_id: number;
  created_at: string;
};

export function getAsset(id: number): AssetDetail | undefined {
  return db()
    .prepare(
      ASSET_SELECT.replace(
        "a.updated_at\n",
        "a.updated_at, a.business_unit, a.fund, a.cost_center, a.project, a.notes, a.custodian_raw, a.model_id, a.status_id, a.created_at\n",
      ) + " WHERE a.id = ?",
    )
    .get(id) as AssetDetail | undefined;
}

export type ActivityRow = {
  id: number;
  asset_id: number | null;
  asset_tag: string | null;
  asset_name: string | null;
  person_id: number | null;
  person: string | null;
  action: string;
  note: string | null;
  actor: string;
  created_at: string;
};

const ACTIVITY_SELECT = /* sql */ `
  SELECT ac.id, ac.asset_id, a.asset_tag, a.name AS asset_name, ac.person_id, p.name AS person,
         ac.action, ac.note, ac.actor, ac.created_at
  FROM activity ac
  LEFT JOIN assets a ON a.id = ac.asset_id
  LEFT JOIN people p ON p.id = ac.person_id
`;

export function listActivity(opts: { assetId?: number; personId?: number; limit?: number; offset?: number }) {
  const where: string[] = [];
  const params: SQLInputValue[] = [];
  if (opts.assetId) {
    where.push("ac.asset_id = ?");
    params.push(opts.assetId);
  }
  if (opts.personId) {
    where.push("ac.person_id = ?");
    params.push(opts.personId);
  }
  return db()
    .prepare(
      `${ACTIVITY_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY ac.created_at DESC, ac.id DESC LIMIT ? OFFSET ?`,
    )
    .all(...params, opts.limit ?? 50, opts.offset ?? 0) as ActivityRow[];
}

export function countActivity(): number {
  return (db().prepare("SELECT COUNT(*) AS n FROM activity").get() as { n: number }).n;
}

export function dashboardStats() {
  const conn = db();
  const one = (sql: string) => conn.prepare(sql).get() as Record<string, number | null>;
  const totals = one(`
    SELECT COUNT(*) AS total,
      SUM(CASE WHEN a.person_id IS NOT NULL AND s.type='deployable' THEN 1 ELSE 0 END) AS deployed,
      SUM(CASE WHEN a.person_id IS NULL AND s.type='deployable' THEN 1 ELSE 0 END) AS ready,
      SUM(CASE WHEN s.type='pending' THEN 1 ELSE 0 END) AS pending,
      SUM(CASE WHEN s.type='undeployable' THEN 1 ELSE 0 END) AS undeployable,
      SUM(CASE WHEN s.type='archived' THEN 1 ELSE 0 END) AS archived,
      SUM(CASE WHEN s.type<>'archived' THEN COALESCE(a.purchase_cost,0) ELSE 0 END) AS cost,
      SUM(CASE WHEN s.type<>'archived' THEN COALESCE(a.book_value,0) ELSE 0 END) AS nbv,
      SUM(CASE WHEN s.name='Lost / Stolen' THEN COALESCE(a.purchase_cost,0) ELSE 0 END) AS loss_cost,
      SUM(CASE WHEN s.name='Lost / Stolen' THEN COALESCE(a.book_value,0) ELSE 0 END) AS loss_nbv
    FROM assets a JOIN status_labels s ON s.id = a.status_id`);
  const replacement = one(
    `SELECT COUNT(*) AS n FROM assets a JOIN status_labels s ON s.id=a.status_id
     LEFT JOIN models m ON m.id=a.model_id WHERE ${VIEWS.replacement.where}`,
  ).n;
  const noacn = one(
    `SELECT COUNT(*) AS n FROM assets a JOIN status_labels s ON s.id=a.status_id WHERE ${VIEWS.noacn.where}`,
  ).n;
  const people = one("SELECT COUNT(*) AS n FROM people WHERE active = 1").n;

  const byStatus = conn
    .prepare(
      `SELECT s.id, s.name, s.type, s.color, COUNT(a.id) AS count FROM status_labels s
       LEFT JOIN assets a ON a.status_id = s.id GROUP BY s.id ORDER BY count DESC`,
    )
    .all() as { id: number; name: string; type: StatusType; color: string; count: number }[];
  const byModel = conn
    .prepare(
      `SELECT m.id, m.name, m.manufacturer, COUNT(a.id) AS count FROM models m
       JOIN assets a ON a.model_id = m.id GROUP BY m.id ORDER BY count DESC LIMIT 8`,
    )
    .all() as { id: number; name: string; manufacturer: string | null; count: number }[];
  const byLocation = conn
    .prepare(
      `SELECT l.id, l.name, COUNT(a.id) AS count FROM locations l
       JOIN assets a ON a.location_id = l.id AND a.person_id IS NULL
       GROUP BY l.id ORDER BY count DESC LIMIT 8`,
    )
    .all() as { id: number; name: string; count: number }[];
  const ages = conn
    .prepare(
      `SELECT CASE
         WHEN a.purchase_date IS NULL THEN 'Sem data'
         WHEN julianday('now') - julianday(a.purchase_date) < 365.25*2 THEN '< 2 anos'
         WHEN julianday('now') - julianday(a.purchase_date) < 365.25*4 THEN '2–4 anos'
         WHEN julianday('now') - julianday(a.purchase_date) < 365.25*6 THEN '4–6 anos'
         ELSE '> 6 anos' END AS bucket, COUNT(*) AS count
       FROM assets a JOIN status_labels s ON s.id=a.status_id
       WHERE s.type <> 'archived' GROUP BY bucket`,
    )
    .all() as { bucket: string; count: number }[];
  const order = ["< 2 anos", "2–4 anos", "4–6 anos", "> 6 anos", "Sem data"];
  ages.sort((x, y) => order.indexOf(x.bucket) - order.indexOf(y.bucket));

  return { totals, replacement, noacn, people, byStatus, byModel, byLocation, ages };
}

export function listPeople(q?: string) {
  const params: SQLInputValue[] = [];
  let where = "";
  if (q) {
    where = "WHERE p.name LIKE ? OR p.email LIKE ? OR p.department LIKE ?";
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  return db()
    .prepare(
      `SELECT p.id, p.name, p.email, p.department, p.active, l.name AS location,
              COUNT(a.id) AS assets,
              SUM(CASE WHEN a.acn_signed = 0 THEN 1 ELSE 0 END) AS without_acn
       FROM people p
       LEFT JOIN assets a ON a.person_id = p.id
       LEFT JOIN locations l ON l.id = p.location_id
       ${where} GROUP BY p.id ORDER BY p.name COLLATE NOCASE`,
    )
    .all(...params) as {
    id: number;
    name: string;
    email: string | null;
    department: string | null;
    active: number;
    location: string | null;
    assets: number;
    without_acn: number | null;
  }[];
}

export function getPerson(id: number) {
  return db()
    .prepare(
      `SELECT p.*, l.name AS location FROM people p LEFT JOIN locations l ON l.id = p.location_id WHERE p.id = ?`,
    )
    .get(id) as
    | {
        id: number;
        name: string;
        email: string | null;
        department: string | null;
        location_id: number | null;
        location: string | null;
        notes: string | null;
        active: number;
        created_at: string;
      }
    | undefined;
}

export function listLocations() {
  return db()
    .prepare(
      `SELECT l.id, l.name, l.address, COUNT(a.id) AS assets,
              (SELECT COUNT(*) FROM people p WHERE p.location_id = l.id) AS people
       FROM locations l LEFT JOIN assets a ON a.location_id = l.id
       GROUP BY l.id ORDER BY l.name COLLATE NOCASE`,
    )
    .all() as { id: number; name: string; address: string | null; assets: number; people: number }[];
}

export function listModels() {
  return db()
    .prepare(
      `SELECT m.id, m.name, m.manufacturer, m.eol_months, c.name AS category, COUNT(a.id) AS assets,
              SUM(CASE WHEN a.person_id IS NOT NULL THEN 1 ELSE 0 END) AS deployed
       FROM models m LEFT JOIN categories c ON c.id = m.category_id
       LEFT JOIN assets a ON a.model_id = m.id
       GROUP BY m.id ORDER BY assets DESC, m.name COLLATE NOCASE`,
    )
    .all() as {
    id: number;
    name: string;
    manufacturer: string | null;
    eol_months: number;
    category: string | null;
    assets: number;
    deployed: number | null;
  }[];
}

export function listStatusLabels() {
  return db()
    .prepare(
      `SELECT s.id, s.name, s.type, s.color, COUNT(a.id) AS assets FROM status_labels s
       LEFT JOIN assets a ON a.status_id = s.id GROUP BY s.id ORDER BY s.id`,
    )
    .all() as { id: number; name: string; type: StatusType; color: string; assets: number }[];
}

export function listCategories() {
  return db()
    .prepare(
      `SELECT c.id, c.name, COUNT(DISTINCT m.id) AS models, COUNT(a.id) AS assets FROM categories c
       LEFT JOIN models m ON m.category_id = c.id LEFT JOIN assets a ON a.model_id = m.id
       GROUP BY c.id ORDER BY c.name COLLATE NOCASE`,
    )
    .all() as { id: number; name: string; models: number; assets: number }[];
}

export function selectOptions() {
  const conn = db();
  const q = (sql: string) => conn.prepare(sql).all() as { id: number; name: string }[];
  return {
    statuses: conn.prepare("SELECT id, name, type FROM status_labels ORDER BY id").all() as {
      id: number;
      name: string;
      type: StatusType;
    }[],
    models: q("SELECT id, name FROM models ORDER BY name COLLATE NOCASE"),
    locations: q("SELECT id, name FROM locations ORDER BY name COLLATE NOCASE"),
    people: q("SELECT id, name FROM people WHERE active = 1 ORDER BY name COLLATE NOCASE"),
    categories: q("SELECT id, name FROM categories ORDER BY name COLLATE NOCASE"),
  };
}
