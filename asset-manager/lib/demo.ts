import "server-only";
import { db, log, upsertNamed } from "./db";
import { personKey } from "./custodian";

// Entirely fictional demo inventory so the app is explorable before the real
// workbook is imported. Names, serials and tags are generated, not real.
const FIRST = ["Ana", "Bruno", "Carla", "Dércio", "Elsa", "Fátima", "Gil", "Helena", "Ivo", "Joana", "Lúcia", "Mário", "Nádia", "Óscar", "Paula", "Rui", "Sara", "Tomás", "Vera", "Zito"];
const LAST = ["Tembe", "Machava", "Cossa", "Mondlane", "Nhaca", "Bila", "Langa", "Mabunda", "Chissano", "Zandamela"];
const MODELS: [string, string, string, number][] = [
  ["Dell Latitude 5430", "Dell", "Laptop", 1290],
  ["HP ProBook 440 G10", "HP", "Laptop", 1115],
  ["Lenovo ThinkBook 14 i7", "Lenovo", "Laptop", 1394],
  ["Dell Latitude 7420", "Dell", "Laptop", 1650],
  ["Dell Latitude 3420", "Dell", "Laptop", 1245],
  ["Apple MacBook Pro 14", "Apple", "Laptop", 2400],
  ["Dell OptiPlex 7010", "Dell", "Desktop", 980],
  ["HP LaserJet Pro M404", "HP", "Printer", 450],
];

function rng(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
}

export function seedDemoIfEmpty() {
  if (process.env.SEED_DEMO === "false") return;
  const conn = db();
  const n = (conn.prepare("SELECT COUNT(*) AS n FROM assets").get() as { n: number }).n;
  const seeded = conn.prepare("SELECT COUNT(*) AS n FROM activity WHERE action = 'demo'").get() as { n: number };
  if (n > 0 || seeded.n > 0) return;

  const r = rng(42);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const status = (name: string) =>
    (conn.prepare("SELECT id FROM status_labels WHERE name = ?").get(name) as { id: number }).id;

  conn.exec("BEGIN IMMEDIATE");
  try {
    const people: number[] = [];
    const used = new Set<string>();
    while (people.length < 28) {
      const name = `${pick(FIRST)} ${pick(LAST)}`;
      if (used.has(name)) continue;
      used.add(name);
      const dept = pick(["Programa", "Operações", "Finanças", "RH", "ICT", "Comunicação"]);
      people.push(
        Number(
          conn
            .prepare("INSERT INTO people(name, name_key, department, email) VALUES (?, ?, ?, ?)")
            .run(name, personKey(name), dept, `${personKey(name).replace(" ", ".")}@example.org`)
            .lastInsertRowid,
        ),
      );
    }
    const modelIds = MODELS.map(([name, mfr, cat]) => {
      const catId = upsertNamed(conn, "categories", cat);
      return Number(
        conn
          .prepare("INSERT INTO models(name, manufacturer, category_id) VALUES (?, ?, ?)")
          .run(name, mfr, catId).lastInsertRowid,
      );
    });
    const ict = upsertNamed(conn, "locations", "ICT Office");
    const locs = ["ICT Office", "ICT Warehouse", "Maputo Office", "Pemba Sub-Office"].map((l) =>
      upsertNamed(conn, "locations", l),
    );

    for (let i = 0; i < 60; i++) {
      const mi = i < 52 ? Math.floor(r() * 6) : 6 + Math.floor(r() * 2);
      const [model, , , cost] = MODELS[mi];
      const year = 2018 + Math.floor(r() * 8);
      const date = `${year}-${String(1 + Math.floor(r() * 12)).padStart(2, "0")}-15`;
      const age = 2026.9 - year;
      const nbv = Math.max(0, Math.round(cost * (1 - age / 5) * 100) / 100);
      const roll = r();
      let st = "Ready to Deploy";
      let person: number | null = null;
      if (roll < 0.62) person = pick(people);
      else if (roll < 0.7) st = "Damaged";
      else if (roll < 0.74) st = "Out for Diagnosis";
      else if (roll < 0.77) st = "Lost / Stolen";
      else if (roll < 0.83) st = "Obsolete";
      else if (roll < 0.86) st = "Pending Verification";
      const tag = `DEMO-${String(1000 + i)}`;
      const serial = `SN${Math.floor(r() * 36 ** 6).toString(36).toUpperCase().padStart(6, "0")}${i}`;
      const res = conn
        .prepare(
          `INSERT INTO assets(asset_tag, erp_number, serial, name, model_id, status_id, person_id, location_id,
             purchase_date, purchase_cost, book_value, business_unit, fund, cost_center, acn_signed, last_audit_at, last_audit_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DEMO-BU', 'FUND1', '10000', ?, ?, 'AD')`,
        )
        .run(
          tag,
          String(5000 + i),
          serial,
          model,
          modelIds[mi],
          status(st),
          person,
          person ? null : pick(locs) ?? ict,
          date,
          cost,
          nbv,
          person && r() < 0.7 ? 1 : 0,
          `${1 + Math.floor(r() * 28)}/${1 + Math.floor(r() * 11)}/26`,
        );
      const id = Number(res.lastInsertRowid);
      log(conn, id, null, "create", "Activo de demonstração", "demo");
      if (person) log(conn, id, person, "checkout", "Atribuído", "demo");
    }
    log(conn, null, null, "demo", "Dados de demonstração carregados", "system");
    conn.exec("COMMIT");
  } catch (e) {
    conn.exec("ROLLBACK");
    throw e;
  }
}
