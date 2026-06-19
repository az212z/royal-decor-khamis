import { test, expect } from "@playwright/test";

test.describe("رويال للديكور — static site", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("has RTL Arabic document and title", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page).toHaveTitle(/رويال للديكور/);
  });

  test("hero headline and CTAs render", async ({ page }) => {
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("link", { name: "اطلب عرض سعر" })).toBeVisible();
  });

  test("Google rating 4.2 is cited", async ({ page }) => {
    await expect(page.locator(".trust").getByText("تقييم 4.2")).toBeVisible();
    await expect(page.locator(".trust").getByText(/74/)).toBeVisible();
  });

  test("every image has alt text and a loading file", async ({ page }) => {
    const imgs = page.locator("img");
    const count = await imgs.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const alt = await imgs.nth(i).getAttribute("alt");
      expect(alt, `image ${i} must have alt`).toBeTruthy();
    }
  });

  test("all image files load (no 404)", async ({ page }) => {
    const srcs = await page.locator("img").evaluateAll((els) =>
      els.map((e) => (e as HTMLImageElement).getAttribute("src"))
    );
    for (const src of srcs) {
      const res = await page.request.get(src!);
      expect(res.status(), `${src} should be reachable`).toBeLessThan(400);
    }
  });

  test("full-screen mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const menu = page.locator("#mobileMenu");
    await expect(menu).not.toHaveClass(/open/);
    await page.locator("#burger").click();
    await expect(menu).toHaveClass(/open/);
    // verify it covers the full viewport width
    const box = await menu.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(380);
    await page.locator("#mmClose").click();
    await expect(menu).not.toHaveClass(/open/);
  });

  test("no horizontal scroll at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("quote form validates required fields", async ({ page }) => {
    await page.locator("#quote").scrollIntoViewIfNeeded();
    await page.locator("#quoteSubmit").click();
    await expect(page.locator("#q-name").locator("xpath=ancestor::div[contains(@class,'field')]")).toHaveClass(/invalid/);
  });

  test("valid quote saves to localStorage", async ({ page }) => {
    await page.locator("#q-name").fill("أبو محمد");
    await page.locator("#q-phone").fill("0551234567");
    await page.locator("#q-service").selectOption({ label: "ورق جدران" });
    // Prevent the real wa.me popup from opening a tab in the test
    await page.addInitScript(() => { window.open = () => null; });
    await page.locator("#quoteSubmit").click();
    await expect(page.locator("#toast")).toHaveClass(/show/);
    const stored = await page.evaluate(() => localStorage.getItem("royal_quotes"));
    expect(stored).toContain("أبو محمد");
  });

  test("lightbox opens from gallery", async ({ page }) => {
    await page.locator(".gallery-item").first().click();
    await expect(page.locator("#lightbox")).toHaveClass(/open/);
    await page.locator("#lbClose").click();
    await expect(page.locator("#lightbox")).not.toHaveClass(/open/);
  });

  test("JSON-LD HomeGoodsStore with rating present", async ({ page }) => {
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain("HomeGoodsStore");
    expect(ld).toContain("4.2");
    expect(ld).toContain("74");
  });

  test("404 page returns branded content", async ({ page }) => {
    await page.goto("/404.html");
    await expect(page.getByText("الصفحة غير موجودة")).toBeVisible();
    await expect(page.getByRole("link", { name: "العودة للرئيسية" })).toBeVisible();
  });
});
