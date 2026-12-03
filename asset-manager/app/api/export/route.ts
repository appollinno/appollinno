import type { NextRequest } from "next/server";
import { currentUser } from "@/lib/auth";
import { allAssetsForExport } from "@/lib/queries";

const HEADERS = [
  ["asset_tag", "Asset Tag"], ["erp_number", "ERP Asset Number"], ["serial", "Serial Number"],
  ["name", "Description"], ["model", "Model"], ["manufacturer", "Manufacturer"], ["category", "Category"],
  ["status", "Status"], ["person", "Assigned To"], ["location", "Location"],
  ["purchase_date", "In Service Date"], ["age_years", "Years Old"], ["purchase_cost", "Cost"],
  ["book_value", "Net Book Value"], ["acn_signed", "ACN Signed"], ["last_audit_at", "Last Verified"],
  ["last_audit_by", "Verified By"],
] as const;

function csvCell(v: unknown): string {
  if (v == null) return "";
  let s = String(v);
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: NextRequest) {
  if (!(await currentUser())) return new Response("Unauthorized", { status: 401 });
  const p = req.nextUrl.searchParams;
  const rows = allAssetsForExport({
    q: p.get("q") ?? undefined,
    view: p.get("view") ?? undefined,
    status: p.get("status") ?? undefined,
    model: p.get("model") ?? undefined,
    location: p.get("location") ?? undefined,
    person: p.get("person") ?? undefined,
    category: p.get("category") ?? undefined,
  });
  const lines = [HEADERS.map(([, h]) => h).join(",")];
  for (const r of rows) {
    lines.push(
      HEADERS.map(([k]) => csvCell(k === "acn_signed" ? (r.person_id ? (r.acn_signed ? "Yes" : "No") : "") : r[k])).join(","),
    );
  }
  const date = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="assets-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
