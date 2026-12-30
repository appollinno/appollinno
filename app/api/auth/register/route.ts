import { NextResponse } from "next/server";
import { startSession } from "@/lib/auth/session";
import { createUser, EmailTakenError, toPublicUser } from "@/lib/auth/store";
import { cleanEmail, cleanText, readJsonObject } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const name = cleanText(body?.name, 100);
  const email = cleanEmail(body?.email);
  const password = body?.password;

  if (!name || !email || typeof password !== "string" || password.length < 8 || password.length > 200) {
    return NextResponse.json(
      { error: "Name, a valid email, and a password of 8 to 200 characters are required." },
      { status: 400 }
    );
  }

  try {
    const user = createUser(name, email, password);
    const res = NextResponse.json({ user: toPublicUser(user) });
    startSession(res, user.id);
    return res;
  } catch (err) {
    if (err instanceof EmailTakenError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    throw err;
  }
}
