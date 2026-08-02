import { expect, test } from "@playwright/test";
import { createCustomer, login, unique, userFromEnv } from "./support";

test.beforeEach(async ({ page }) => { const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!); });

test("create, validate, edit, search, archive and restore customer", async ({ page }) => {
  await page.goto("/customers/new");
  await page.getByRole("button", { name: "Create customer" }).click();
  await expect(page.getByText(/name/i).filter({ visible: true }).last()).toBeVisible();

  const customer = await createCustomer(page);
  await page.getByRole("link", { name: "Edit" }).click();
  const renamed = unique("Renamed Customer");
  await page.getByLabel("Customer name").fill(renamed);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: renamed })).toBeVisible();

  await page.goto(`/customers?q=${encodeURIComponent(renamed)}`);
  await expect(page.getByText(renamed).first()).toBeVisible();
  await page.goto(`/customers/${customer.id}`);
  await page.getByRole("button", { name: "Archive" }).click();
  await page.getByRole("button", { name: "Archive customer" }).click();
  await page.goto("/customers");
  await expect(page.getByText(renamed)).toHaveCount(0);
  await page.goto(`/customers/${customer.id}`);
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByRole("button", { name: "Archive" })).toBeVisible();
});

test("random customer ID is not found", async ({ page }) => {
  await page.goto("/customers/00000000-0000-4000-8000-000000000000");
  await expect(page.getByText(/not found/i)).toBeVisible();
});

test("CSV preview rejects invalid rows and imports a valid small file", async ({ page }) => {
  await page.goto("/customers/import");
  await page.getByLabel(/CSV file/i).setInputFiles({ name: "invalid.csv", mimeType: "text/csv", buffer: Buffer.from("name,email\n,not-an-email") });
  await expect(page.getByText(/invalid/i).first()).toBeVisible();
  const name = unique("CSV Customer");
  await page.getByLabel(/CSV file/i).setInputFiles({ name: "valid.csv", mimeType: "text/csv", buffer: Buffer.from(`name,email\n${name},csv@example.test`) });
  await expect(page.getByText(name)).toBeVisible();
  await page.getByRole("button", { name: /Import 1 customer/ }).click();
  await expect(page).toHaveURL(/\/customers/);
});
