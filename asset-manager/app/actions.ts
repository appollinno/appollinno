"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { mkdirSync, readFileSync, writeFileSync, unlinkSync, existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { db, tx, log } from "@/lib/db";
import { authenticate, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { personKey } from "@/lib/custodian";
import { loadWorkbook, listSheets, importSheet, type ImportSummary, type SheetInfo } from "@/lib/importer";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  const s = typeof v === "string" ? v.trim() : "";
  return s === "" ? null : s;
};
const num = (fd: FormData, k: string) => {
  const s = str(fd, k);
  if (s == null) return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};
const int = (fd: FormData, k: string) => {
  const n = num(fd, k);
  return n == null ? null : Math.trunc(n);
};

// ---------- auth ----------

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = authenticate(str(fd, "email") ?? "", String(fd.get("password") ?? ""));
  if (!user) return { error: "Email ou palavra-passe inválidos." };
  await createSession(user.id);
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

// ---------- assets ----------

function assetValues(fd: FormData) {
  const name = str(fd, "name");
  const statusId = int(fd, "status_id");
  if (!name) throw new Error("O nome/descrição é obrigatório.");
  if (!statusId) throw new Error("Escolha um estado.");
  return {
    asset_tag: str(fd, "asset_tag"),
    erp_number: str(fd, "erp_number"),
    serial: str(fd, "serial"),
    name,
    model_id: int(fd, "model_id"),
    status_id: statusId,
    location_id: int(fd, "location_id"),
    purchase_date: str(fd, "purchase_date"),
    purchase_cost: num(fd, "purchase_cost"),
    book_value: num(fd, "book_value"),
    business_unit: str(fd, "business_unit"),
    fund: str(fd, "fund"),
    cost_center: str(fd, "cost_center"),
    project: str(fd, "project"),
    acn_signed: fd.get("acn_signed") ? 1 : 0,
    notes: str(fd, "notes"),
  };
}

function friendly(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/UNIQUE constraint failed: assets.asset_tag/.test(msg)) return "Já existe um activo com essa etiqueta.";
  if (/UNIQUE constraint failed: assets.serial/.test(msg)) return "Já existe um activo com esse número de série.";
  if (/UNIQUE constraint failed/.test(msg)) return "Já existe um registo com esse nome.";
  return msg;
}

export async function createAssetAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  let id: number;
  try {
    const v = assetValues(fd);
    id = tx((conn) => {
      const cols = Object.keys(v);
      const r = conn
        .prepare(`INSERT INTO assets(${cols.join(",")}) VALUES (${cols.map((c) => "$" + c).join(",")})`)
        .run(v);
      const newId = Number(r.lastInsertRowid);
      if (!v.asset_tag) {
        conn.prepare("UPDATE assets SET asset_tag = ? WHERE id = ?").run(`AST-${String(newId).padStart(5, "0")}`, newId);
      }
      log(conn, newId, null, "create", "Activo criado", user.email);
      return newId;
    });
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/hardware/${id}`);
}

export async function updateAssetAction(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  try {
    const v = assetValues(fd);
    tx((conn) => {
      const before = conn.prepare("SELECT status_id FROM assets WHERE id = ?").get(id) as
        | { status_id: number }
        | undefined;
      if (!before) throw new Error("Activo não encontrado.");
      conn
        .prepare(
          `UPDATE assets SET ${Object.keys(v).map((k) => `${k} = $${k}`).join(", ")}, updated_at = datetime('now') WHERE id = $id`,
        )
        .run({ ...v, id });
      const st = conn.prepare("SELECT name FROM status_labels WHERE id = ?").get(v.status_id) as { name: string };
      log(conn, id, null, "update", before.status_id !== v.status_id ? `Editado; estado → ${st.name}` : "Editado", user.email);
    });
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/hardware/${id}`);
}

export async function deleteAssetAction(id: number) {
  await requireAdmin();
  db().prepare("DELETE FROM assets WHERE id = ?").run(id);
  revalidatePath("/", "layout");
  redirect("/hardware");
}

export async function checkoutAction(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const personId = int(fd, "person_id");
  if (!personId) return { error: "Escolha a pessoa." };
  try {
    tx((conn) => {
      const a = conn
        .prepare("SELECT a.person_id, s.type FROM assets a JOIN status_labels s ON s.id = a.status_id WHERE a.id = ?")
        .get(id) as { person_id: number | null; type: string } | undefined;
      if (!a) throw new Error("Activo não encontrado.");
      if (a.type !== "deployable") throw new Error("Só activos com estado 'atribuível' podem ser atribuídos.");
      if (a.person_id) throw new Error("O activo já está atribuído; faça check-in primeiro.");
      conn
        .prepare(
          "UPDATE assets SET person_id = ?, location_id = NULL, acn_signed = ?, updated_at = datetime('now') WHERE id = ?",
        )
        .run(personId, fd.get("acn_signed") ? 1 : 0, id);
      log(conn, id, personId, "checkout", str(fd, "note"), user.email);
    });
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/", "layout");
  return { ok: "Activo atribuído." };
}

export async function checkinAction(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  try {
    tx((conn) => {
      const a = conn.prepare("SELECT person_id FROM assets WHERE id = ?").get(id) as
        | { person_id: number | null }
        | undefined;
      if (!a?.person_id) throw new Error("O activo não está atribuído.");
      const statusId = int(fd, "status_id");
      conn
        .prepare(
          `UPDATE assets SET person_id = NULL, acn_signed = 0, location_id = ?,
             status_id = COALESCE(?, status_id), updated_at = datetime('now') WHERE id = ?`,
        )
        .run(int(fd, "location_id"), statusId, id);
      log(conn, id, a.person_id, "checkin", str(fd, "note"), user.email);
    });
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/", "layout");
  return { ok: "Check-in feito." };
}

export async function auditAction(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const today = new Date().toISOString().slice(0, 10);
  tx((conn) => {
    conn
      .prepare("UPDATE assets SET last_audit_at = ?, last_audit_by = ?, updated_at = datetime('now') WHERE id = ?")
      .run(today, user.name, id);
    log(conn, id, null, "audit", str(fd, "note") ?? "Verificação física", user.email);
  });
  revalidatePath("/", "layout");
  return { ok: "Verificação registada." };
}

// ---------- people & reference data ----------

export async function savePersonAction(id: number | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (!name) return { error: "O nome é obrigatório." };
  const v = {
    name,
    name_key: personKey(name),
    email: str(fd, "email"),
    department: str(fd, "department"),
    location_id: int(fd, "location_id"),
    notes: str(fd, "notes"),
    active: fd.get("active") === null && id ? 0 : 1,
  };
  let newId = id;
  try {
    if (id) {
      db()
        .prepare(
          "UPDATE people SET name=$name, name_key=$name_key, email=$email, department=$department, location_id=$location_id, notes=$notes, active=$active WHERE id=$id",
        )
        .run({ ...v, id });
    } else {
      newId = Number(
        db()
          .prepare(
            "INSERT INTO people(name, name_key, email, department, location_id, notes, active) VALUES ($name,$name_key,$email,$department,$location_id,$notes,$active)",
          )
          .run(v).lastInsertRowid,
      );
    }
  } catch (e) {
    return { error: /UNIQUE/.test(String(e)) ? "Já existe uma pessoa com esse nome." : friendly(e) };
  }
  revalidatePath("/", "layout");
  redirect(`/people/${newId}`);
}

export async function createLocationAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (!name) return { error: "O nome é obrigatório." };
  try {
    db().prepare("INSERT INTO locations(name, address) VALUES (?, ?)").run(name, str(fd, "address"));
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/locations");
  return { ok: `Localização "${name}" criada.` };
}

export async function createModelAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (!name) return { error: "O nome é obrigatório." };
  try {
    db()
      .prepare("INSERT INTO models(name, manufacturer, category_id, eol_months) VALUES (?, ?, ?, ?)")
      .run(name, str(fd, "manufacturer"), int(fd, "category_id"), int(fd, "eol_months") ?? 48);
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/models");
  return { ok: `Modelo "${name}" criado.` };
}

export async function updateModelEolAction(id: number, fd: FormData) {
  await requireAdmin();
  const eol = int(fd, "eol_months");
  if (eol && eol > 0) db().prepare("UPDATE models SET eol_months = ? WHERE id = ?").run(eol, id);
  revalidatePath("/", "layout");
}

export async function createStatusAction(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(fd, "name");
  const type = str(fd, "type");
  if (!name || !type || !["deployable", "pending", "undeployable", "archived"].includes(type))
    return { error: "Nome e tipo são obrigatórios." };
  try {
    db()
      .prepare("INSERT INTO status_labels(name, type, color) VALUES (?, ?, ?)")
      .run(name, type, str(fd, "color") ?? "#64748b");
  } catch (e) {
    return { error: friendly(e) };
  }
  revalidatePath("/status-labels");
  return { ok: `Estado "${name}" criado.` };
}

// ---------- Excel import ----------

const UPLOAD_DIR = path.join(process.env.ASSET_DATA_DIR ?? path.join(process.cwd(), "data"), "uploads");
const UPLOAD_ID = /^[0-9a-f-]{36}$/;

export type ImportState =
  | {
      error?: string;
      uploadId?: string;
      fileName?: string;
      sheets?: SheetInfo[];
      summary?: ImportSummary;
    }
  | undefined;

export async function uploadWorkbookAction(_prev: ImportState, fd: FormData): Promise<ImportState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Escolha um ficheiro .xlsx." };
  if (!/\.xlsx$/i.test(file.name)) return { error: "Só ficheiros .xlsx são suportados." };
  const buf = Buffer.from(await file.arrayBuffer());
  try {
    const wb = await loadWorkbook(buf);
    const sheets = listSheets(wb);
    mkdirSync(UPLOAD_DIR, { recursive: true });
    const uploadId = randomUUID();
    writeFileSync(path.join(UPLOAD_DIR, `${uploadId}.xlsx`), buf);
    return { uploadId, fileName: file.name, sheets };
  } catch (e) {
    return { error: `Não foi possível ler o ficheiro: ${friendly(e)}` };
  }
}

export async function runImportAction(_prev: ImportState, fd: FormData): Promise<ImportState> {
  const user = await requireAdmin();
  const uploadId = str(fd, "uploadId") ?? "";
  const sheet = str(fd, "sheet");
  const commit = fd.get("mode") === "commit";
  if (!UPLOAD_ID.test(uploadId)) return { error: "Carregamento inválido; volte a enviar o ficheiro." };
  const file = path.join(UPLOAD_DIR, `${uploadId}.xlsx`);
  if (!existsSync(file)) return { error: "O ficheiro expirou; volte a enviá-lo." };
  if (!sheet) return { error: "Escolha uma folha." };
  try {
    const wb = await loadWorkbook(readFileSync(file));
    const summary = importSheet(wb, sheet, { dryRun: !commit, actor: user.email });
    const base = { uploadId, fileName: str(fd, "fileName") ?? undefined, sheets: listSheets(wb), summary };
    if (commit) {
      unlinkSync(file);
      revalidatePath("/", "layout");
      return { ...base, uploadId: undefined };
    }
    return base;
  } catch (e) {
    return { error: friendly(e), uploadId, sheets: undefined };
  }
}

export async function resetInventoryAction(fd: FormData) {
  const user = await requireAdmin();
  if (fd.get("confirm") !== "APAGAR") redirect("/import?reset=confirm");
  tx((conn) => {
    conn.exec("DELETE FROM activity; DELETE FROM assets; DELETE FROM people; DELETE FROM models;");
    log(conn, null, null, "demo", `Inventário apagado por ${user.email}`, user.email);
  });
  revalidatePath("/", "layout");
  redirect("/import?reset=done");
}
