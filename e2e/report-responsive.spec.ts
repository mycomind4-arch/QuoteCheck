import { expect, test } from "@playwright/test";

const widths = [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];

const sampleQuote = [
  "NORTH COAST ROOFING",
  "Residential roof replacement",
  "Remove existing shingles: $1,200.00",
  "New shingles and underlayment: $4,800.00",
  "Flashing and drip edge: $950.00",
  "Labor: $2,400.00",
  "Materials subtotal: $6,950.00",
  "Subtotal: $9,350.00",
  "Tax: $748.00",
  "Total: $10,098.00",
  "Tear-off and disposal billed separately.",
  "Payment: 60% deposit due at signing.",
].join("\n");

test("home page and full report workflow remain usable across device widths", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("heading", { name: /the number on the quote is never the whole story/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /open the full apex roofing sample report/i }),
  ).toBeVisible();

  const pasteTab = page.getByRole("tab", { name: /paste text/i });
  await pasteTab.click();
  await expect(pasteTab).toHaveAttribute("aria-selected", "true");
  await page.getByRole("textbox", { name: "Quote text" }).fill(sampleQuote);
  await page.getByRole("button", { name: "Check my quote" }).click();

  const report = page.locator('section[aria-label^="QuoteCheck report for"]');
  await expect(report).toBeVisible({ timeout: 20_000 });
  await expect(report.getByText("Quote Clarity Score", { exact: true })).toBeVisible();
  await expect(report.getByRole("heading", { name: "What deserves your attention" })).toBeVisible();
  await expect(report.getByRole("heading", { name: "Line-item review" })).toBeVisible();
  await expect(
    report.getByRole("heading", { name: "Questions to ask before you sign" }),
  ).toBeVisible();

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await expect(report).toBeVisible();
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      report:
        document.querySelector('[aria-label^="QuoteCheck report for"]')?.getBoundingClientRect()
          .width ?? 0,
      reportLeft:
        document.querySelector('[aria-label^="QuoteCheck report for"]')?.getBoundingClientRect()
          .left ?? 0,
      reportRight:
        document.querySelector('[aria-label^="QuoteCheck report for"]')?.getBoundingClientRect()
          .right ?? 0,
    }));
    expect(
      dimensions.document,
      `document overflows at ${width}px: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(
      dimensions.reportLeft,
      `report is clipped on the left at ${width}px`,
    ).toBeGreaterThanOrEqual(-1);
    expect(dimensions.reportRight, `report exceeds viewport at ${width}px`).toBeLessThanOrEqual(
      dimensions.viewport + 1,
    );
    const expectedLeft = Math.max(width < 640 ? 12 : 24, (width - 1440) / 2);
    expect(
      Math.abs(dimensions.reportLeft - expectedLeft),
      `report is not centered at ${width}px: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(1);
    expect(dimensions.report).toBeGreaterThan(0);

    if ([320, 390, 768, 1440].includes(width)) {
      await report.screenshot({ path: `test-results/e2e/report-${width}px.png` });
    }
  }

  const downloadPromise = page.waitForEvent("download");
  await report.getByRole("button", { name: /download report pdf/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
});

test("sample report dialog adapts for narrow screens and comparison widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const sampleReport = page.getByRole("button", {
      name: /open the full apex roofing sample report/i,
    });
    await expect(sampleReport).toBeVisible();
    await sampleReport.scrollIntoViewIfNeeded();
    if (await page.evaluate(() => "ontouchstart" in window)) {
      await sampleReport.tap();
    } else {
      const sampleBounds = await sampleReport.boundingBox();
      if (!sampleBounds) throw new Error("Sample report preview is not measurable.");
      await page.mouse.click(
        sampleBounds.x + sampleBounds.width / 2,
        sampleBounds.y + sampleBounds.height / 2,
      );
    }
    const dialog = page.getByRole("dialog");
    await expect(dialog).toHaveAttribute("data-state", "open");
    const bounds = await dialog.boundingBox();
    expect(bounds?.width ?? 0).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  }
});

test("mobile navigation opens and closes without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const menu = page.getByRole("button", { name: "Open menu" });
  await expect(menu).toBeVisible();
  if (await page.evaluate(() => "ontouchstart" in window)) {
    await menu.tap();
  } else {
    await menu.click();
  }
  const closeMenu = page.getByRole("button", { name: "Close menu" });
  await expect(closeMenu).toHaveAttribute("aria-expanded", "true");
  await expect(
    page
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Samples" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Samples" })
    .click();
  await expect(page).toHaveURL(/\/samples$/);
  // The Samples route uses its own page layout, so the home-page mobile menu
  // should be unmounted rather than leaving an open menu behind.
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveCount(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("PDF upload, original document viewer and evidence search fit phone and tablet widths", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  const fileInput = page.locator('input[type="file"]');
  await expect(fileInput).toBeAttached();
  await fileInput.setInputFiles("qa/synthetic-quotes/02-duplicate-roofing.pdf");
  await expect(page.getByText("02-duplicate-roofing.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Check my quote" }).click();

  const report = page.locator('section[aria-label^="QuoteCheck report for"]');
  await expect(report).toBeVisible({ timeout: 30_000 });
  await report.getByRole("button", { name: /open original pdf/i }).click();
  await expect(report.getByRole("heading", { name: "Read the original quote" })).toBeVisible();
  const search = report.getByRole("textbox", { name: "Search inside this PDF" });
  await expect(search).toBeVisible({ timeout: 30_000 });
  const zoom = report.getByRole("textbox", { name: "PDF zoom percentage" });
  await expect(zoom).toBeVisible();
  await search.fill("SUMMIT ROOFING");
  await search.press("Enter");
  await expect(report.getByLabel("Search results")).toBeVisible();

  for (const width of [320, 360, 390, 430, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    const dimensions = await page.evaluate(() => {
      const canvas = document.querySelector('[aria-label^="QuoteCheck report for"] canvas');
      const viewer = canvas?.closest(".overflow-auto");
      return {
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        canvasWidth: canvas?.getBoundingClientRect().width ?? 0,
        viewerWidth: viewer?.clientWidth ?? 0,
      };
    });
    expect(
      dimensions.document,
      `PDF viewer causes horizontal overflow at ${width}px: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(
      dimensions.canvasWidth,
      `PDF page is clipped instead of fitting the viewer at ${width}px: ${JSON.stringify(dimensions)}`,
    ).toBeLessThanOrEqual(dimensions.viewerWidth + 1);
  }

  const initialZoom = Number(await zoom.inputValue());
  await report.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(async () => Number(await zoom.inputValue())).toBeGreaterThan(initialZoom);
});

test("security headers and disabled review endpoint have explicit responses", async ({
  request,
}) => {
  const home = await request.get("/");
  expect(home.ok()).toBeTruthy();
  expect(home.headers()["x-content-type-options"]).toBe("nosniff");
  expect(home.headers()["x-frame-options"]).toBe("DENY");
  expect(home.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(home.headers()["permissions-policy"]).toContain("camera=()");
  expect(home.headers()["strict-transport-security"]).toContain("max-age=31536000");
  expect(home.headers()["content-security-policy-report-only"]).toContain("default-src 'self'");
  expect(await home.text()).not.toContain("fonts.googleapis.com");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(sitemap.headers()["content-type"]).toContain("xml");
  expect(await sitemap.text()).toContain("https://quotecheck.mycomind4.workers.dev/");

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain(
    "Sitemap: https://quotecheck.mycomind4.workers.dev/sitemap.xml",
  );

  const post = await request.post("/api/review", { data: {} });
  expect(post.status()).toBe(503);
  await expect(post.json()).resolves.toMatchObject({ error: "ai_disabled" });

  const get = await request.get("/api/review");
  expect(get.status()).toBe(405);
  expect(get.headers()["allow"]).toBe("POST");
  await expect(get.json()).resolves.toMatchObject({ error: "method_not_allowed" });

  const options = await request.fetch("/api/review", { method: "OPTIONS" });
  expect([204, 405]).toContain(options.status());
  if (options.status() === 405) {
    expect(options.headers()["allow"]).toBe("POST");
  }
});
