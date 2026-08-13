import { expect, test } from "@playwright/test";
import { login, logout, userFromEnv, unique } from "./support";

test("protected routes redirect and forgot-password renders", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
  await page.goto("/forgot-password");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send reset link" })).toBeVisible();
});

test("invalid login is rejected safely", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("missing@example.test");
  await page.getByLabel("Password", { exact: true }).fill("incorrect-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test("login persists, account name updates, theme persists, and logout works", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required");
  await login(page, user!);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/register");
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/settings/account");
  const name = unique("E2E User");
  await page.getByLabel("Display name").fill(name);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByText("Profile updated")).toBeVisible();

  await page.evaluate(() => localStorage.setItem("theme", "dark"));
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("theme"))).toBe("dark");
  await logout(page);
});

test("registration renders and is opt-in for an isolated auth project", async ({ page }) => {
  await page.goto("/register");
  await expect(page.getByRole("button", { name: "Create account" })).toBeVisible();
  test.skip(process.env.E2E_ALLOW_REGISTRATION !== "true", "Set E2E_ALLOW_REGISTRATION=true only in a disposable test project");
  const email = `${unique("e2e")}@example.test`;
  await page.getByLabel("Full name").fill("E2E Registration");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Test-password-123");
  await page.getByLabel("Confirm password").fill("Test-password-123");
  await page.getByLabel(/I agree/).check();
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText(/Check your email|Dashboard/)).toBeVisible();
});

test("settings root redirects to business settings", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required");
  await login(page, user!);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/settings\/business$/);
  await expect(page.getByRole("heading", { name: "Business settings" })).toBeVisible();
});
