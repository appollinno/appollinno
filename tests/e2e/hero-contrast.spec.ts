import { expect, test } from "@playwright/test";

// contrast.spec.ts reads CSS colours, so it can't see text sitting on a photo.
// This hides the text, samples the pixels behind it, and compares those.
for (const colorScheme of ["light", "dark"] as const) {
  test(`hero and navigation are legible over the photo (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(800);

    const boxes = await page.evaluate(() => {
      const heroText = document.querySelector("main h1")!.parentElement!;
      const targets = [
        ...document.querySelectorAll("header nav a"),
        heroText.children[0],
        heroText.children[1],
        heroText.children[2],
      ];
      return targets
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            text: el.textContent!.trim().slice(0, 30) || el.getAttribute("aria-label")!,
            color: getComputedStyle(el).color,
            large: parseFloat(getComputedStyle(el).fontSize) >= 24,
            icon: !el.textContent!.trim(),
            x: r.x, y: r.y, width: r.width, height: r.height,
          };
        })
        .filter((b) => b.width > 0);
    });

    await page.addStyleTag({
      content: "* { transition: none !important } header nav, header nav *, main h1, main h1 ~ *, main p { visibility: hidden !important }",
    });
    await expect(page.locator("header nav a").first()).toBeHidden();
    await expect(page.locator("main h1")).toBeHidden();
    const shot = (await page.screenshot({ scale: "css" })).toString("base64");

    const failures = await page.evaluate(
      async ({ shot, boxes }) => {
        const img = new Image();
        img.src = `data:image/png;base64,${shot}`;
        await img.decode();
        const ctx = Object.assign(document.createElement("canvas"), {
          width: img.width,
          height: img.height,
        }).getContext("2d", { willReadFrequently: true })!;
        const lum = (c: ArrayLike<number>) => {
          const [r, g, b] = [0, 1, 2].map((i) => {
            const v = c[i] / 255;
            return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return boxes.flatMap((b) => {
          ctx.drawImage(img, 0, 0);
          const px = ctx.getImageData(b.x, b.y, b.width, b.height).data;
          const ratios: number[] = [];
          const step = Math.max(1, Math.floor(px.length / 4 / 1500)) * 4;
          for (let i = 0; i < px.length; i += step) {
            const bg = [px[i], px[i + 1], px[i + 2]];
            ctx.fillStyle = `rgb(${bg})`;
            ctx.fillRect(0, 0, 1, 1);
            ctx.fillStyle = b.color;
            ctx.fillRect(0, 0, 1, 1);
            const l1 = lum(ctx.getImageData(0, 0, 1, 1).data);
            const l2 = lum(bg);
            ratios.push((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
          }
          ratios.sort((a, c) => a - c);
          const p5 = ratios[Math.floor(ratios.length * 0.05)];
          return p5 < (b.large || b.icon ? 3 : 4.5) ? [{ text: b.text, ratio: p5.toFixed(2) }] : [];
        });
      },
      { shot, boxes }
    );
    expect(failures).toEqual([]);
  });
}
