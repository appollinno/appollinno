import { rmSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const ADMIN = "admin@appollo.coffee";
const DEV_PASSWORD = "AppolloAdmin!2026";
let dir: string;

/** Loads the store as a freshly started server would. */
async function start(env: { password?: string; production?: boolean }) {
  vi.stubEnv("ADMIN_SEED_PASSWORD", env.password ?? "");
  vi.stubEnv("NODE_ENV", env.production ? "production" : "development");
  vi.resetModules();
  return import("@/lib/auth/store");
}

beforeEach(() => {
  const subdir = `unit-${crypto.randomUUID()}`;
  dir = path.join(process.cwd(), ".data", subdir);
  vi.stubEnv("APPOLLO_DATA_SUBDIR", subdir);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});

describe("admin password", () => {
  it("changes when the variable changes, and signs old sessions out", async () => {
    let store = await start({ password: "first-password" });
    const token = store.createSession(store.verifyUser(ADMIN, "first-password")!.id);

    store = await start({ password: "second-password" });
    expect(store.verifyUser(ADMIN, "first-password")).toBeNull();
    expect(store.verifyUser(ADMIN, "second-password")?.role).toBe("admin");
    expect(store.getUserBySessionToken(token)).toBeNull();
  });

  it("keeps sessions when the password hasn't changed", async () => {
    let store = await start({ password: "same-password" });
    const token = store.createSession(store.verifyUser(ADMIN, "same-password")!.id);
    store = await start({ password: "same-password" });
    expect(store.getUserBySessionToken(token)?.email).toBe(ADMIN);
  });

  it("never accepts the development password in production", async () => {
    let store = await start({});
    expect(store.verifyUser(ADMIN, DEV_PASSWORD)?.role).toBe("admin");
    store = await start({ production: true });
    expect(store.verifyUser(ADMIN, DEV_PASSWORD)).toBeNull();
  });

  it("can't be claimed by registering its address", async () => {
    const store = await start({ production: true });
    expect(() => store.createUser("X", "Admin@Appollo.coffee", "password123")).toThrow(
      store.EmailTakenError
    );
  });
});

describe("sessions", () => {
  it("expire on the server", async () => {
    vi.useFakeTimers();
    const store = await start({});
    const user = store.createUser("Jane", "jane@example.com", "password123");
    const token = store.createSession(user.id);
    vi.advanceTimersByTime((store.SESSION_MAX_AGE_SECONDS - 60) * 1000);
    expect(store.getUserBySessionToken(token)?.id).toBe(user.id);
    vi.advanceTimersByTime(120 * 1000);
    expect(store.getUserBySessionToken(token)).toBeNull();
  });
});
