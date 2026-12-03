import "server-only";
import ExcelJS from "exceljs";
import type { DatabaseSync } from "node:sqlite";
import { db, upsertNamed, log } from "./db";
import { parseCustodian, decideStatus, guessManufacturer, personKey } from "./custodian";
import {
  type Cell,
  type Row,
  type Mapping,
  findHeader,
  cellText,
  cellNumber,
  cellDate,
  normaliseErp,
  normaliseLocation,
  categoryFromSheet,
} from "./sheet";

export type SheetInfo = { name: string; rows: number; recognised: boolean; fields: number };

export type ImportSummary = {
  sheet: string;
  dryRun: boolean;
  headerRow: number;
  mappedFields: string[];
  created: number;
  updated: number;
  unchanged: number;
  skipped: number;
  peopleCreated: number;
  preview: {
    tag: string | null;
    serial: string | null;
    name: string;
    status: string;
    person: string | null;
    location: string | null;
    action: "create" | "update" | "unchanged" | "skip";
  }[];
  warnings: string[];
};

function normaliseCell(v: ExcelJS.CellValue): Cell {
  if (v == null) return null;
  if (v instanceof Date) return v;
  if (typeof v === "object") {
    if ("result" in v) return normaliseCell((v as ExcelJS.CellFormulaValue).result as ExcelJS.CellValue);
    if ("richText" in v) return (v as ExcelJS.CellRichTextValue).richText.map((r) => r.text).join("");
    if ("text" in v) return String((v as ExcelJS.CellHyperlinkValue).text);
    if ("error" in v) return null;
    return null;
  }
  return v as Cell;
}

export async function loadWorkbook(buf: ArrayBuffer | Buffer): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  // exceljs' typings predate Node's generic Buffer type.
  await wb.xlsx.load(buf as unknown as ExcelJS.Buffer);
  return wb;
}

export function sheetRows(ws: ExcelJS.Worksheet): Row[] {
  const rows: Row[] = [];
  ws.eachRow({ includeEmpty: true }, (row, n) => {
    const values = (row.values as ExcelJS.CellValue[]).slice(1).map(normaliseCell);
    rows[n - 1] = values;
  });
  for (let i = 0; i < rows.length; i++) rows[i] ??= [];
  return rows;
}

export function listSheets(wb: ExcelJS.Workbook): SheetInfo[] {
  return wb.worksheets.map((ws) => {
    const rows = sheetRows(ws);
    const hdr = findHeader(rows);
    const dataRows = hdr
      ? rows.slice(hdr.index + 1).filter((r) => rowHasIdentity(r, hdr.mapping)).length
      : 0;
    return {
      name: ws.name,
      rows: dataRows,
      recognised: !!hdr,
      fields: hdr ? Object.keys(hdr.mapping).length : 0,
    };
  });
}

function get(row: Row, m: Mapping, f: keyof Mapping): Cell | undefined {
  const i = m[f];
  return i === undefined ? undefined : row[i];
}

function rowHasIdentity(row: Row, m: Mapping) {
  return !!(cellText(get(row, m, "serial")) || cellText(get(row, m, "asset_tag")));
}

function flag(v: Cell | undefined) {
  return (cellNumber(v) ?? 0) > 0;
}

/**
 * Import one sheet. Assets are matched by serial number, then tag, then ERP
 * number, so re-importing next month's sheet updates rather than duplicates.
 * With dryRun the whole run happens inside a transaction that is rolled back.
 */
export function importSheet(
  wb: ExcelJS.Workbook,
  sheetName: string,
  opts: { dryRun: boolean; actor: string },
): ImportSummary {
  const ws = wb.getWorksheet(sheetName);
  if (!ws) throw new Error(`Folha "${sheetName}" não encontrada no ficheiro.`);
  const rows = sheetRows(ws);
  const hdr = findHeader(rows);
  if (!hdr) throw new Error(`Não foi possível reconhecer o cabeçalho da folha "${sheetName}".`);
  const m = hdr.mapping;

  const summary: ImportSummary = {
    sheet: sheetName,
    dryRun: opts.dryRun,
    headerRow: hdr.index + 1,
    mappedFields: Object.keys(m),
    created: 0,
    updated: 0,
    unchanged: 0,
    skipped: 0,
    peopleCreated: 0,
    preview: [],
    warnings: [],
  };

  const conn = db();
  conn.exec("BEGIN IMMEDIATE");
  try {
    for (const row of rows.slice(hdr.index + 1)) {
      importRow(conn, row, m, sheetName, opts.actor, summary);
    }
    conn.exec(opts.dryRun ? "ROLLBACK" : "COMMIT");
  } catch (err) {
    conn.exec("ROLLBACK");
    throw err;
  }
  return summary;
}

type ExistingAsset = {
  id: number;
  person_id: number | null;
  status_id: number;
  location_id: number | null;
  book_value: number | null;
  custodian_raw: string | null;
  notes: string | null;
};

function importRow(
  conn: DatabaseSync,
  row: Row,
  m: Mapping,
  sheetName: string,
  actor: string,
  s: ImportSummary,
) {
  const serial = cellText(get(row, m, "serial"));
  let tag = cellText(get(row, m, "asset_tag"));
  const erp = normaliseErp(get(row, m, "erp_number"));
  const name = cellText(get(row, m, "name")) ?? cellText(get(row, m, "model"));
  if (!serial && !tag) {
    if (row.some((c) => c != null && String(c).trim() !== "")) s.skipped++;
    return;
  }
  if (!name) {
    s.skipped++;
    return;
  }

  const custodianRaw = cellText(get(row, m, "custodian"));
  const comments = cellText(get(row, m, "comments"));
  const cust = parseCustodian(custodianRaw);
  const statusName = /retired/i.test(sheetName)
    ? "Disposed"
    : decideStatus({
        status: get(row, m, "status"),
        comments,
        custodianLost: cust.lost,
        flagLoss: flag(get(row, m, "flag_loss")),
        flagDisposal: flag(get(row, m, "flag_disposal")),
        flagDiagnosis: flag(get(row, m, "flag_diagnosis")),
      });

  // Category + model
  const categoryName =
    cellText(get(row, m, "category")) ?? categoryFromSheet(sheetName, name);
  const categoryId = upsertNamed(conn, "categories", categoryName);
  const modelName = cellText(get(row, m, "model")) ?? name;
  let model = conn.prepare("SELECT id FROM models WHERE name = ?").get(modelName) as
    | { id: number }
    | undefined;
  if (!model) {
    const r = conn
      .prepare("INSERT INTO models(name, manufacturer, category_id) VALUES (?, ?, ?)")
      .run(modelName, guessManufacturer(modelName), categoryId);
    model = { id: Number(r.lastInsertRowid) };
  }

  const status = conn.prepare("SELECT id, type FROM status_labels WHERE name = ?").get(statusName) as {
    id: number;
    type: string;
  };

  // Person (only deployable assets are "checked out" to someone)
  let personId: number | null = null;
  if (cust.person) {
    const key = personKey(cust.person);
    const p = conn.prepare("SELECT id FROM people WHERE name_key = ?").get(key) as
      | { id: number }
      | undefined;
    if (p) personId = p.id;
    else {
      personId = Number(
        conn.prepare("INSERT INTO people(name, name_key) VALUES (?, ?)").run(cust.person, key)
          .lastInsertRowid,
      );
      s.peopleCreated++;
    }
  }

  const locName = cust.location ?? normaliseLocation(get(row, m, "location"));
  const locationId = locName ? upsertNamed(conn, "locations", locName) : null;

  const existing = findExisting(conn, serial, tag, erp);

  // Tags must stay unique; a clash with a different asset is reported, not fatal.
  if (tag) {
    const clash = conn.prepare("SELECT id FROM assets WHERE asset_tag = ?").get(tag) as
      | { id: number }
      | undefined;
    if (clash && clash.id !== existing?.id) {
      s.warnings.push(`Tag ${tag} já pertence a outro activo; linha com série ${serial} ficou sem tag.`);
      tag = null;
    }
  }

  const values = {
    asset_tag: tag,
    erp_number: erp,
    serial,
    name,
    model_id: model.id,
    status_id: status.id,
    person_id: personId,
    location_id: locationId,
    purchase_date: cellDate(get(row, m, "purchase_date")),
    purchase_cost: cellNumber(get(row, m, "purchase_cost")),
    book_value: cellNumber(get(row, m, "book_value")),
    business_unit: cellText(get(row, m, "business_unit")),
    fund: cellText(get(row, m, "fund")),
    cost_center: normaliseErp(get(row, m, "cost_center")),
    project: cellText(get(row, m, "project")),
    acn_signed: cust.acnSigned ? 1 : 0,
    notes: comments && comments.toUpperCase() !== "CHECKED" ? comments : null,
    custodian_raw: custodianRaw,
    last_audit_by: cust.verifiedBy,
    last_audit_at: cust.verifiedOn,
  };

  let action: "create" | "update" | "unchanged";
  if (!existing) {
    const cols = Object.keys(values);
    const r = conn
      .prepare(`INSERT INTO assets(${cols.join(",")}) VALUES (${cols.map((c) => "$" + c).join(",")})`)
      .run(values);
    const assetId = Number(r.lastInsertRowid);
    log(conn, assetId, null, "import", `Criado a partir da folha "${sheetName}"`, actor);
    if (personId) log(conn, assetId, personId, "checkout", "Atribuído (importação)", actor);
    s.created++;
    action = "create";
  } else {
    const changed =
      existing.person_id !== personId ||
      existing.status_id !== status.id ||
      existing.location_id !== locationId ||
      existing.custodian_raw !== custodianRaw ||
      existing.book_value !== values.book_value ||
      existing.notes !== values.notes;
    if (changed) {
      // Only overwrite with non-null values so a sparse sheet doesn't erase data.
      const entries = Object.entries(values).filter(
        ([k, v]) => v !== null || k === "person_id" || k === "notes",
      );
      conn
        .prepare(
          `UPDATE assets SET ${entries.map(([k]) => `${k} = $${k}`).join(", ")},
           updated_at = datetime('now') WHERE id = $id`,
        )
        .run({ ...Object.fromEntries(entries), id: existing.id });
      if (existing.person_id && existing.person_id !== personId)
        log(conn, existing.id, existing.person_id, "checkin", `Devolvido (folha "${sheetName}")`, actor);
      if (personId && existing.person_id !== personId)
        log(conn, existing.id, personId, "checkout", `Atribuído (folha "${sheetName}")`, actor);
      if (existing.status_id !== status.id)
        log(conn, existing.id, null, "update", `Estado → ${statusName} (folha "${sheetName}")`, actor);
      s.updated++;
      action = "update";
    } else {
      s.unchanged++;
      action = "unchanged";
    }
  }

  if (s.preview.length < 25) {
    s.preview.push({
      tag,
      serial,
      name,
      status: statusName,
      person: cust.person,
      location: locName,
      action,
    });
  }
}

function findExisting(
  conn: DatabaseSync,
  serial: string | null,
  tag: string | null,
  erp: string | null,
): ExistingAsset | undefined {
  const cols = "id, person_id, status_id, location_id, book_value, custodian_raw, notes";
  if (serial) {
    const a = conn.prepare(`SELECT ${cols} FROM assets WHERE serial = ?`).get(serial);
    if (a) return a as ExistingAsset;
  }
  if (tag) {
    const a = conn.prepare(`SELECT ${cols} FROM assets WHERE asset_tag = ?`).get(tag);
    if (a) return a as ExistingAsset;
  }
  if (erp) {
    const a = conn.prepare(`SELECT ${cols} FROM assets WHERE erp_number = ?`).get(erp);
    if (a) return a as ExistingAsset;
  }
  return undefined;
}
