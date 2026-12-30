import { NextResponse } from "next/server";
import { startSession } from "@/lib/auth/session";
import { toPublicUser, verifyUser } from "@/lib/auth/store";
import { cleanText, readJsonObject } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const email = cleanText(body?.email, 254);
  const password = body?.password;
  if (!email || typeof password !== "string" || !password || password.length > 200) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }

  const user = verifyUser(email, password);
  if (!user) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const res = NextResponse.json({ user: toPublicUser(user) });
  startSession(res, user.id);
  return res;
}
