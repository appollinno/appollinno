import { NextResponse } from "next/server";
import { cleanEmail, readJsonObject } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const email = cleanEmail(body?.email);
  if (!email) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  // TODO: integrate with a real email provider / CRM once credentials are available.
  console.log(`[newsletter] subscribed: ${email}`);

  return NextResponse.json({ ok: true });
}
