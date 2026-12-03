import "server-only";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

export const SESSION_COOKIE = "am_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h working day

export type SessionUser = { id: number; email: string; name: string; role: "admin" | "viewer" };

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/**
 * Ensure an admin exists. ADMIN_EMAIL / ADMIN_PASSWORD set it explicitly;
 * otherwise development uses a documented default and production generates a
 * random password, printed once to the server log.
 */
export function ensureAdmin() {
  const conn = db();
  const count = (conn.prepare("SELECT COUNT(*) AS n FROM app_users").get() as { n: number }).n;
  if (count > 0) return;
  const email = process.env.ADMIN_EMAIL ?? "admin@example.org";
  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    if (process.env.NODE_ENV === "production") {
      password = randomBytes(12).toString("base64url");
      console.warn(`[asset-manager] Initial admin created: ${email} / ${password} — change it after first login.`);
    } else {
      password = "admin12345";
    }
  }
  conn
    .prepare("INSERT INTO app_users(email, name, password_hash, role) VALUES (?, ?, ?, 'admin')")
    .run(email, "Administrator", hashPassword(password));
}

export function authenticate(email: string, password: string): SessionUser | null {
  ensureAdmin();
  const row = db()
    .prepare("SELECT id, email, name, role, password_hash FROM app_users WHERE email = ?")
    .get(email.trim()) as (SessionUser & { password_hash: string }) | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_TTL_MS;
  const conn = db();
  conn.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  conn
    .prepare("INSERT INTO sessions(token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sha256(token), userId, expires);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
  jar.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT u.id, u.email, u.name, u.role FROM sessions s
       JOIN app_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(sha256(token), Date.now()) as SessionUser | undefined;
  return row ?? null;
}

/** For pages and read-only handlers. */
export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

/** For every mutation: Server Actions are public endpoints, so check here. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("Apenas administradores podem alterar dados.");
  return user;
}
