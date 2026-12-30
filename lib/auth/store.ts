import { pbkdf2Sync, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { readStore, withStore } from "@/lib/server-store";

// Mock, file-backed auth store for local development and demos only.
// This is NOT production-ready: there is no email verification, rate
// limiting, or password-reset flow, and the data file is plaintext on
// disk. Replace with Supabase Auth (see supabase/migrations/0001_init.sql,
// which already models `customers` as 1:1 with `auth.users`) before going
// live. See lib/server-store.ts for why this reads/writes a file instead
// of keeping state in a module-level Map.

export type UserRole = "customer" | "admin";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: UserRole;
  createdAt: string;
}

interface Session {
  userId: string;
  expiresAt: number;
}

interface AuthData {
  users: MockUser[];
  sessions: Record<string, Session>; // keyed by token
}

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export class EmailTakenError extends Error {}

const STORE_NAME = "auth";
const EMPTY: AuthData = { users: [], sessions: {} };

function load(): AuthData {
  syncAdminAccount();
  return readStore<AuthData>(STORE_NAME, EMPTY);
}

function hashPassword(password: string, salt: string) {
  return pbkdf2Sync(password, salt, 100_000, 64, "sha256").toString("hex");
}

function passwordMatches(password: string, salt: string, expectedHash: string) {
  return timingSafeEqual(
    Buffer.from(hashPassword(password, salt), "hex"),
    Buffer.from(expectedHash, "hex")
  );
}

export function createUser(
  name: string,
  email: string,
  password: string
) {
  return withStore<AuthData, MockUser>(STORE_NAME, EMPTY, (data) => {
    const key = email.toLowerCase();
    if (key === ADMIN_EMAIL || data.users.some((u) => u.email === key)) {
      throw new EmailTakenError("An account with that email already exists.");
    }
    const salt = randomBytes(16).toString("hex");
    const user: MockUser = {
      id: randomUUID(),
      name,
      email: key,
      passwordHash: hashPassword(password, salt),
      salt,
      role: "customer",
      createdAt: new Date().toISOString(),
    };
    return { next: { ...data, users: [...data.users, user] }, result: user };
  });
}

const ADMIN_EMAIL = "admin@appollo.coffee";
const DEV_ADMIN_PASSWORD = "AppolloAdmin!2026";

let adminSynced = false;

/**
 * Makes the admin account match ADMIN_SEED_PASSWORD, so changing the variable
 * changes the password and signs existing admin sessions out. Without it, the
 * well-known development password works in development only: in production the
 * account is not created, and one still using that password is removed.
 */
function syncAdminAccount() {
  if (adminSynced) return;
  adminSynced = true;

  const configured = process.env.ADMIN_SEED_PASSWORD;
  const password =
    configured || (process.env.NODE_ENV === "production" ? null : DEV_ADMIN_PASSWORD);

  const current = readStore<AuthData>(STORE_NAME, EMPTY).users.find(
    (u) => u.email === ADMIN_EMAIL
  );

  if (!password) {
    console.warn("[auth] ADMIN_SEED_PASSWORD is not set, so admin sign-in is disabled.");
    if (current && passwordMatches(DEV_ADMIN_PASSWORD, current.salt, current.passwordHash)) {
      replaceAdmin(null);
    }
    return;
  }
  if (current && passwordMatches(password, current.salt, current.passwordHash)) return;

  const salt = randomBytes(16).toString("hex");
  replaceAdmin({
    id: current?.id ?? randomUUID(),
    name: "Appollo Admin",
    email: ADMIN_EMAIL,
    passwordHash: hashPassword(password, salt),
    salt,
    role: "admin",
    createdAt: current?.createdAt ?? new Date().toISOString(),
  });
}

function replaceAdmin(admin: MockUser | null) {
  withStore<AuthData, void>(STORE_NAME, EMPTY, (data) => {
    const removed = data.users.find((u) => u.email === ADMIN_EMAIL);
    const users = data.users.filter((u) => u.email !== ADMIN_EMAIL);
    return {
      next: {
        users: admin ? [...users, admin] : users,
        sessions: Object.fromEntries(
          Object.entries(data.sessions).filter(([, s]) => s.userId !== removed?.id)
        ),
      },
      result: undefined,
    };
  });
}

export function verifyUser(email: string, password: string) {
  const user = load().users.find((u) => u.email === email.toLowerCase());
  if (!user) {
    // Same work as a real check, so timing doesn't reveal who has an account.
    hashPassword(password, "no-such-user");
    return null;
  }
  return passwordMatches(password, user.salt, user.passwordHash) ? user : null;
}

export function createSession(userId: string) {
  return withStore<AuthData, string>(STORE_NAME, EMPTY, (data) => {
    const token = randomBytes(32).toString("hex");
    const now = Date.now();
    const live = Object.entries(data.sessions).filter(([, s]) => s.expiresAt > now);
    const session = { userId, expiresAt: now + SESSION_MAX_AGE_SECONDS * 1000 };
    return {
      next: { ...data, sessions: { ...Object.fromEntries(live), [token]: session } },
      result: token,
    };
  });
}

export function getUserBySessionToken(token: string | undefined) {
  if (!token) return null;
  const data = load();
  const session = data.sessions[token];
  if (!session || !(session.expiresAt > Date.now())) return null;
  return data.users.find((u) => u.id === session.userId) ?? null;
}

export function deleteSession(token: string | undefined) {
  if (!token) return;
  withStore<AuthData, void>(STORE_NAME, EMPTY, (data) => {
    const sessions = { ...data.sessions };
    delete sessions[token];
    return { next: { ...data, sessions }, result: undefined };
  });
}

export function listUsers() {
  return [...load().users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function toPublicUser(user: MockUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}
