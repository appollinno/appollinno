import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Claude Code's cloud environment ships its own Chromium at this path. Anywhere
// else (GitHub Actions, a laptop) use the one `playwright install` downloads.
const PREINSTALLED_CHROMIUM = "/opt/pw-browsers/chromium";

const launchOptions = {
  executablePath: existsSync(PREINSTALLED_CHROMIUM) ? PREINSTALLED_CHROMIUM : undefined,
  args: ["--headless", "--no-sandbox"],
};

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
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    {
      name: "chromium",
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
