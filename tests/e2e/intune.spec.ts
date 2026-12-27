import { test, expect } from "@playwright/test";

test.describe("/intune community page", () => {
  test("uses its own chrome, not the coffee shop's", async ({ page }) => {
    await page.goto("/intune");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Cada dispositivo");
    await expect(page.getByRole("link", { name: "Shop", exact: true })).toHaveCount(0);
    await expect(page.getByRole("main")).toHaveCount(1);
  });

  test("hero video plays and can be paused", async ({ page }) => {
    await page.goto("/intune");
    const video = page.locator("video").first();
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0);
    await page.getByRole("button", { name: /Pausar vídeo: a Terra/ }).click();
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  });

  test("video does not start by itself under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/intune");
    await expect(page.getByRole("button", { name: /Reproduzir vídeo: a Terra/ })).toBeVisible();
    await page.waitForTimeout(500);
    const paused = await page
      .locator("video")
      .first()
      .evaluate((v: HTMLVideoElement) => v.paused);
    expect(paused).toBe(true);
  });

  test("access check reacts to the device state", async ({ page }) => {
    await page.goto("/intune");
    const verdict = page.getByRole("status");
    await expect(verdict).toContainText("Acesso bloqueado");
    await page.getByRole("switch", { name: "Sistema atualizado" }).check();
    await expect(verdict).toContainText("Pode entrar");
    await page.getByRole("switch", { name: "Tem PIN ou biometria" }).uncheck();
    await expect(verdict).toContainText("Defina um PIN");
  });

  test("does not scroll sideways", async ({ page }) => {
    await page.goto("/intune");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
