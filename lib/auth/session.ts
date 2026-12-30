import { cookies } from "next/headers";
import { connection, type NextResponse } from "next/server";
import {
  createSession,
  deleteSession,
  getUserBySessionToken,
  SESSION_MAX_AGE_SECONDS,
  toPublicUser,
} from "@/lib/auth/store";

const SESSION_COOKIE = "appollo_session";

export async function getCurrentUser() {
  // Checking session expiry reads the clock, which Next.js only allows per request.
  await connection();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const user = getUserBySessionToken(token);
  return user ? toPublicUser(user) : null;
}

export async function getCurrentAdmin() {
  const user = await getCurrentUser();
  return user?.role === "admin" ? user : null;
}

export function startSession(res: NextResponse, userId: string) {
  res.cookies.set(SESSION_COOKIE, createSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function endSession(res: NextResponse) {
  const cookieStore = await cookies();
  deleteSession(cookieStore.get(SESSION_COOKIE)?.value);
  res.cookies.delete(SESSION_COOKIE);
}
