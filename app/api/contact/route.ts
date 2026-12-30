import { NextResponse } from "next/server";
import { cleanEmail, cleanText, readJsonObject } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const name = cleanText(body?.name, 100);
  const email = cleanEmail(body?.email);
  const message = cleanText(body?.message, 5000, { multiline: true });

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "Please enter your name, a valid email, and a message of up to 5,000 characters." },
      { status: 400 }
    );
  }

  // TODO: forward to a real inbox / CRM once an email provider is connected.
  const subject = cleanText(body?.subject, 200) ?? "(no subject)";
  console.log(`[contact] ${name} <${email}>: ${subject}`);

  return NextResponse.json({ ok: true });
}
