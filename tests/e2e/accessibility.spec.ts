import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { login, userFromEnv } from "./support";

test("public auth pages have headings, labels, button names and no serious axe findings", async ({ page }) => {
  for (const route of ["/login", "/register", "/forgot-password"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  }
});

test("authenticated landmarks, global-search keyboard behavior and primary tab action", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!);
  for (const route of ["/dashboard", "/customers", "/invoices", "/reports", "/settings/account"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
  }
  await page.keyboard.press("Control+K");
  await expect(page.getByRole("dialog", { name: "Global search" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Global search" })).toBeHidden();
  await page.goto("/customers");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toBeVisible();
  await expect(page.getByRole("button", { name: /Search customers and invoices/ })).toHaveAttribute("aria-label", /Search/);
});
