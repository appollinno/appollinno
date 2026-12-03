// Pure parsing helpers for the free-text columns of the inventory workbook.
// No database access here, so they can be unit tested in isolation.

export type CustodianParse = {
  /** Staff member holding the asset, when the note names one. */
  person: string | null;
  /** Physical location when the asset is not with a person. */
  location: string | null;
  /** Verification date as written in the sheet, e.g. "15/10/26". */
  verifiedOn: string | null;
  /** Initials of whoever verified it, e.g. "AM". */
  verifiedBy: string | null;
  /** Asset Custody Note signed. */
  acnSigned: boolean;
  /** Staff still has to hand back an older device. */
  pendingReturn: boolean;
  lost: boolean;
};

const LOCATION_RULES: [RegExp, string][] = [
  [/warehouse/i, "ICT Warehouse"],
  [/maputo\s*office/i, "Maputo Office"],
  [/pemba/i, "Pemba Sub-Office"],
  [/beira/i, "Beira Sub-Office"],
  [/nampula/i, "Nampula Sub-Office"],
  [/^(return(ed)?\s+to\s+the\s+)?ict\b|^from\b.*\bict\b|ict\s*office/i, "ICT Office"],
];

export function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/(^|[\s\-'])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** Normalised key used to match the same person across sheets/spellings. */
export function personKey(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseCustodian(raw: unknown): CustodianParse {
  const out: CustodianParse = {
    person: null,
    location: null,
    verifiedOn: null,
    verifiedBy: null,
    acnSigned: false,
    pendingReturn: false,
    lost: false,
  };
  if (raw == null) return out;
  const text = String(raw).replace(/\s+/g, " ").trim();
  if (!text) return out;

  const ver = text.match(/\bv\.?\s*(\d{1,2}[./-]\d{1,2}(?:[./&-]\d{2,4})?)/i);
  if (ver) out.verifiedOn = ver[1];
  const ini = [...text.matchAll(/\[([A-Z]{1,4})\]/g)].pop();
  if (ini) out.verifiedBy = ini[1];
  out.acnSigned = /\bACN\b|\bsigned\b/i.test(text);
  out.pendingReturn = /to return/i.test(text);
  out.lost = /^lost\b|\blost\b/i.test(text) && !/\bprev/i.test(text);

  if (/^\(?formerly/i.test(text) || out.lost) return out;

  for (const [re, loc] of LOCATION_RULES) {
    if (re.test(text)) {
      out.location = loc;
      // "Pemba Office - Rodrigues v.15/10" names the holder after the dash.
      const after = text.match(/office\s*-\s*([\p{L} ]+?)(?:\s+v\.|$)/iu);
      if (after && loc !== "ICT Office") out.person = cleanName(after[1]);
      return out;
    }
  }

  let core = text
    .replace(/\(.*?(\)|$)/g, " ") // parentheticals, even unclosed
    .replace(/\[.*?\]/g, " ")
    .replace(/\s-\s.*$/, " ") // "Name - Signed ACN ..."
    .replace(/\bv\.?\s*\d.*$/i, " ") // "v.15/10 ..."
    .replace(/\b(signed|to return|verif|vam)\b.*$/i, " ")
    .replace(/\d{1,2}[./-]\d{1,2}([./-]\d{2,4})?.*$/, " ");
  core = core.replace(/^(mr|mrs|ms|dr)\.?\s+/i, "").trim();
  out.person = cleanName(core);
  return out;
}

function cleanName(s: string): string | null {
  const name = s.replace(/[^\p{L}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
  const words = name.split(" ").filter(Boolean);
  if (words.length < 1 || words.length > 5 || name.length < 3) return null;
  return name === name.toUpperCase() || name === name.toLowerCase() ? titleCase(name) : name;
}

export type StatusDecision =
  | "Ready to Deploy"
  | "Pending Verification"
  | "Out for Diagnosis"
  | "Damaged"
  | "Lost / Stolen"
  | "Obsolete"
  | "Disposed";

/**
 * Map the sheet's Status column plus the 0/1 tracking columns to one of the
 * default status labels. Loss and disposal flags win over the raw status.
 */
export function decideStatus(input: {
  status?: unknown;
  comments?: unknown;
  custodianLost?: boolean;
  flagLoss?: boolean;
  flagDisposal?: boolean;
  flagDiagnosis?: boolean;
}): StatusDecision {
  const s = String(input.status ?? "").toLowerCase().trim();
  const c = String(input.comments ?? "").toLowerCase();
  if (input.flagLoss || input.custodianLost || /\blost\b|stolen/.test(c)) return "Lost / Stolen";
  if (input.flagDisposal || /dispos/.test(s)) return "Disposed";
  if (/obsolet/.test(s)) return "Obsolete";
  if (/d[ae]m[ae]ged|broken|beyond repair/.test(s)) return "Damaged";
  if (input.flagDiagnosis || /bat+e?r+y|repair|diagnos/.test(s)) return "Out for Diagnosis";
  if (/unknown|investigat/.test(s) || /investigat|clarif/.test(c)) return "Pending Verification";
  return "Ready to Deploy";
}

/** Guess manufacturer from a free-text model description. */
export function guessManufacturer(desc: string): string | null {
  const d = desc.toLowerCase();
  if (/dell|latitude|lati\b/.test(d)) return "Dell";
  if (/\bhp\b|probook|elitebook/.test(d)) return "HP";
  if (/lenovo|thinkpad|thinkbook/.test(d)) return "Lenovo";
  if (/apple|macbook|imac/.test(d)) return "Apple";
  if (/microsoft|surface/.test(d)) return "Microsoft";
  return null;
}
