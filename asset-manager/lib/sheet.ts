// Workbook-shape logic: find the header row of a sheet and map its columns to
// asset fields. Pure functions over plain 2-D arrays so they are testable
// without Excel files.

export type Cell = string | number | boolean | Date | null;
export type Row = Cell[];

export type Field =
  | "erp_number"
  | "name"
  | "category"
  | "model"
  | "serial"
  | "asset_tag"
  | "purchase_date"
  | "purchase_cost"
  | "book_value"
  | "business_unit"
  | "fund"
  | "cost_center"
  | "project"
  | "custodian"
  | "comments"
  | "status"
  | "location"
  | "flag_loss"
  | "flag_disposal"
  | "flag_diagnosis";

// First matching synonym wins; headers are compared lower-cased and trimmed.
const SYNONYMS: [Field, RegExp][] = [
  ["erp_number", /^(asset number( pro ctrl)?|asset id( \/ former asset id)?)$/],
  ["name", /^(asset )?description$/],
  ["category", /^minor category$/],
  ["model", /^model$/],
  ["serial", /^serial number$/],
  ["asset_tag", /^tag number$/],
  ["purchase_date", /^in service date$/],
  ["purchase_cost", /^(current )?cost$/],
  ["book_value", /^(net book value|nbv|nav)$/],
  ["business_unit", /^business unit$/],
  ["fund", /^fund$/],
  ["cost_center", /^(cost cent(er|re)|dept)$/],
  ["project", /^project( number)?$/],
  ["custodian", /^(custodian notes it|custodian \+ date reception.*|employee name)$/],
  ["comments", /^(further comments it|comments it)$/],
  ["status", /^status$/],
  ["location", /^location$/],
  ["flag_loss", /^(potential loss to clarify|loss)$/],
  ["flag_disposal", /^ict for disposal$/],
  ["flag_diagnosis", /^ict office for diagnosis$/],
];

export type Mapping = Partial<Record<Field, number>>;

export function mapHeader(header: Row): Mapping {
  const map: Mapping = {};
  header.forEach((h, idx) => {
    if (typeof h !== "string") return;
    const key = h.toLowerCase().replace(/\s+/g, " ").trim();
    for (const [field, re] of SYNONYMS) {
      if (map[field] === undefined && re.test(key)) {
        map[field] = idx;
        break;
      }
    }
  });
  return map;
}

/** Locate the header row within the first rows: the one mapping most fields. */
export function findHeader(rows: Row[], scan = 15): { index: number; mapping: Mapping } | null {
  let best: { index: number; mapping: Mapping; score: number } | null = null;
  rows.slice(0, scan).forEach((row, index) => {
    const mapping = mapHeader(row);
    const score = Object.keys(mapping).length;
    if (score >= 4 && (mapping.serial !== undefined || mapping.asset_tag !== undefined)) {
      if (!best || score > best.score) best = { index, mapping, score };
    }
  });
  if (!best) return null;
  const { index, mapping } = best;
  return { index, mapping };
}

export function cellText(v: Cell | undefined): string | null {
  if (v == null) return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).replace(/\s+/g, " ").trim();
  return s === "" ? null : s;
}

export function cellNumber(v: Cell | undefined): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && String(v).trim() !== "" ? n : null;
}

const MONTHS: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

/** Normalise Excel dates, "01-Apr-2004" and ISO strings to YYYY-MM-DD. */
export function cellDate(v: Cell | undefined): string | null {
  if (v == null) return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  const s = String(v).trim();
  const dmy = s.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (dmy && MONTHS[dmy[2].toLowerCase()]) {
    return `${dmy[3]}-${MONTHS[dmy[2].toLowerCase()]}-${dmy[1].padStart(2, "0")}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return null;
}

/** ERP numbers appear as 2330, "000000002330" or "MOZ40:000000002330". */
export function normaliseErp(v: Cell | undefined): string | null {
  const s = cellText(v);
  if (!s) return null;
  const digits = s.replace(/^.*:/, "").replace(/\.0+$/, "").replace(/^0+/, "");
  return digits || null;
}

/** "UNFPA-MOZ-MPM.GF.MOZCO21IT" -> "MOZCO21IT"; plain names pass through. */
export function normaliseLocation(v: Cell | undefined): string | null {
  const s = cellText(v);
  if (!s) return null;
  const last = s.split(".").filter(Boolean).pop() ?? s;
  return last.trim() || null;
}

export function categoryFromSheet(sheetName: string, description: string | null): string {
  const s = `${sheetName} ${description ?? ""}`.toLowerCase();
  if (/desktop|optiplex|all-in-one/.test(s)) return "Desktop";
  if (/laptop|notebook|latitude|probook|thinkpad|thinkbook|macbook/.test(s)) return "Laptop";
  if (/monitor|screen/.test(s)) return "Monitor";
  if (/printer/.test(s)) return "Printer";
  if (/phone|mobile|satellite/.test(s)) return "Mobile Phone";
  return "Other";
}
