import "server-only";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { SCHEMA, DEFAULT_STATUS_LABELS, DEFAULT_LOCATIONS, DEFAULT_CATEGORIES } from "./schema";

/**
 * One SQLite file is the single source of truth. Next.js may load this module
 * in several bundles (route handlers vs. pages), so each gets its own
 * connection to the same file; WAL mode makes that safe.
 */
const DATA_DIR = process.env.ASSET_DATA_DIR ?? path.join(process.cwd(), "data");
export const DB_PATH = path.join(DATA_DIR, "assets.db");

type GlobalWithDb = typeof globalThis & { __assetDb?: DatabaseSync };

export function db(): DatabaseSync {
  const g = globalThis as GlobalWithDb;
  if (g.__assetDb) return g.__assetDb;
  mkdirSync(DATA_DIR, { recursive: true });
  const conn = new DatabaseSync(DB_PATH);
  plainRows(conn);
  conn.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  conn.exec(SCHEMA);
  seedReferenceData(conn);
  g.__assetDb = conn;
  return conn;
}

/**
 * node:sqlite returns rows with a null prototype, which React refuses to pass
 * from Server to Client Components. Copy every row into a plain object.
 */
function plainRows(conn: DatabaseSync) {
  const prepare = conn.prepare.bind(conn);
  conn.prepare = (sql: string) => {
    const st = prepare(sql);
    const get = st.get.bind(st);
    const all = st.all.bind(st);
    st.get = ((...args: Parameters<typeof get>) => {
      const r = get(...args);
      return r ? { ...r } : r;
    }) as typeof st.get;
    st.all = ((...args: Parameters<typeof all>) => all(...args).map((r) => ({ ...r }))) as typeof st.all;
    return st;
  };
}

function seedReferenceData(conn: DatabaseSync) {
  const insStatus = conn.prepare(
    "INSERT OR IGNORE INTO status_labels(name, type, color) VALUES (?, ?, ?)",
  );
  for (const s of DEFAULT_STATUS_LABELS) insStatus.run(s.name, s.type, s.color);
  const insLoc = conn.prepare("INSERT OR IGNORE INTO locations(name) VALUES (?)");
  for (const l of DEFAULT_LOCATIONS) insLoc.run(l);
  const insCat = conn.prepare("INSERT OR IGNORE INTO categories(name) VALUES (?)");
  for (const c of DEFAULT_CATEGORIES) insCat.run(c);
}

/** Run `fn` inside a transaction; rolls back on any thrown error. */
export function tx<T>(fn: (conn: DatabaseSync) => T): T {
  const conn = db();
  conn.exec("BEGIN IMMEDIATE");
  try {
    const out = fn(conn);
    conn.exec("COMMIT");
    return out;
  } catch (err) {
    conn.exec("ROLLBACK");
    throw err;
  }
}

/** Find a row id by unique name, creating the row when missing. */
export function upsertNamed(
  conn: DatabaseSync,
  table: "locations" | "categories",
  name: string,
): number {
  const found = conn.prepare(`SELECT id FROM ${table} WHERE name = ? COLLATE NOCASE`).get(name) as
    | { id: number }
    | undefined;
  if (found) return found.id;
  const res = conn.prepare(`INSERT INTO ${table}(name) VALUES (?)`).run(name);
  return Number(res.lastInsertRowid);
}

/** Append an entry to the asset activity log (Snipe-IT style history). */
export function log(
  conn: DatabaseSync,
  assetId: number | null,
  personId: number | null,
  action: string,
  note: string | null,
  actor: string,
) {
  conn
    .prepare("INSERT INTO activity(asset_id, person_id, action, note, actor) VALUES (?, ?, ?, ?, ?)")
    .run(assetId, personId, action, note, actor);
}
