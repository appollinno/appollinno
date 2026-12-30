import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Preinstalled in the cloud sandbox; elsewhere Playwright uses its own browser.
const SANDBOX_CHROMIUM = "/opt/pw-browsers/chromium";
const launchOptions = existsSync(SANDBOX_CHROMIUM)
  ? { executablePath: SANDBOX_CHROMIUM, args: ["--headless", "--no-sandbox"] }
  : {};

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
  },
  webServer: {
    command: "rm -rf .data/e2e && npm run build && npm run start",
    env: { APPOLLO_DATA_SUBDIR: "e2e", ADMIN_SEED_PASSWORD: "e2e-admin-password" },
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    {
      // Changes what the whole shop shows, so it waits for the others to finish.
      name: "admin-editing",
      testMatch: /admin-editing/,
      dependencies: ["chromium", "mobile-chrome"],
      use: { ...devices["Desktop Chrome"], launchOptions },
    },
    {
      name: "chromium",
      testIgnore: /admin-editing/,
      use: {
        ...devices["Desktop Chrome"],
        launchOptions,
      },
    },
    {
      // A narrow-viewport Chrome profile rather than a full mobile device
      // descriptor: `isMobile`/`hasTouch` emulation is unstable under
      // Chromium's headless --no-sandbox mode in this sandboxed environment.
      name: "mobile-chrome",
      testIgnore: /admin-editing/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        userAgent:
          "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Mobile Safari/537.36",
        launchOptions,
      },
    },
  ],
});
