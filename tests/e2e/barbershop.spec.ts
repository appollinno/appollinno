import { test, expect } from "@playwright/test";

test("barbershop page loads its own files and walks to the chair", async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) problems.push(`external: ${r.url()}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
  });

  await page.goto("/barbershop");
  await expect(page).toHaveTitle(/Harlow & Sons/);
  // Lenis is running, and the page computed its scroll track.
  const walk = await page.evaluate("__state().WALK + 10");
  await page.evaluate(`lenis.scrollTo(${walk}, { immediate: true })`);
  await expect(page.locator("#stage")).toHaveClass(/at-chair/);
  // mp4box loaded in the worker and read the film.
  await expect.poll(() => page.evaluate("__state().n"), { timeout: 20_000 }).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});
