import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { refreshCatalog } from "@/lib/cached-catalog";
import type { Parsed } from "@/lib/catalog-input";
import { readJsonObject } from "@/lib/validation";

/** Checks the admin, reads the form, saves it, and refreshes the public pages. */
export async function saveFromAdmin<T>(
  request: Request,
  parse: (input: Record<string, unknown>) => Parsed<T> | null,
  save: (value: T) => void
) {
  if (!(await getCurrentAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const input = await readJsonObject(request, 60_000);
  if (!input) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });

  const result = parse(input);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (result.errors) {
    return NextResponse.json(
      { error: "Please check the highlighted fields.", errors: result.errors },
      { status: 400 }
    );
  }
  save(result.value);
  refreshCatalog();
  return NextResponse.json({ saved: result.value });
}
