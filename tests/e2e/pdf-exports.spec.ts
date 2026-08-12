import { expect, test } from "@playwright/test";
import { createCustomer, createDraftInvoice, login, userFromEnv } from "./support";

test("unauthenticated CSV and backup requests are rejected", async ({ request }) => {
  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  expect(health.headers()["cache-control"]).toContain("no-store");
  expect(await health.json()).toMatchObject({ status: "ok" });
  expect((await request.get("/api/reports/invoices.csv")).status()).toBe(401);
  expect((await request.get("/api/account/backup")).status()).toBe(401);
});

test("owned PDF has safe headers and valid bytes; bad IDs fail safely", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!);
  const customer = await createCustomer(page);
  const invoice = await createDraftInvoice(page, customer.name);
  const response = await page.request.get(`/api/invoices/${invoice.id}/pdf`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect(response.headers()["content-disposition"]).toContain(`${invoice.invoiceNumber}.pdf`);
  expect(response.headers()["cache-control"]).toContain("private");
  expect(response.headers()["cache-control"]).toContain("no-store");
  const bytes = await response.body();
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(bytes.length).toBeGreaterThan(1_000);
  expect((await page.request.get("/api/invoices/not-a-uuid/pdf")).status()).toBe(404);
  expect((await page.request.get("/api/invoices/00000000-0000-4000-8000-000000000000/pdf")).status()).toBe(404);
});

test("owned address label PDF has safe headers and valid bytes", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!);
  const customer = await createCustomer(page);
  const invoice = await createDraftInvoice(page, customer.name);
  const response = await page.request.get(`/api/invoices/${invoice.id}/label`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect(response.headers()["content-disposition"]).toContain(`${invoice.invoiceNumber}-address-label.pdf`);
  expect(response.headers()["cache-control"]).toContain("private");
  expect(response.headers()["cache-control"]).toContain("no-store");
  const bytes = await response.body();
  expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
  expect(bytes.length).toBeGreaterThan(1_000);
  expect((await page.request.get("/api/invoices/not-a-uuid/label")).status()).toBe(404);
});

test("reports filters, CSV metadata, formula neutralization, and private backup", async ({ page }) => {
  const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!);
  const customer = await createCustomer(page, "=E2E-FORMULA");
  await createDraftInvoice(page, customer.name);
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.goto("/reports");
  await expect(page.getByRole("heading", { name: "Invoice reports" })).toBeVisible();
  await page.getByLabel("Date range").selectOption("this-year");
  await page.getByLabel("Status").selectOption("draft");
  const currency = await page.getByLabel("Currency").locator("option").nth(1).getAttribute("value");
  if (currency) await page.getByLabel("Currency").selectOption(currency);
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(page).toHaveURL(/range=this-year/);
  await expect(page).toHaveURL(/status=draft/);
  const csv = await page.request.get(`/api/reports/invoices.csv${new URL(page.url()).search}`);
  expect(csv.headers()["content-type"]).toContain("text/csv");
  expect(csv.headers()["content-disposition"]).toMatch(/invoice-report_.*\.csv/);
  expect(await csv.text()).toContain("'=E2E-FORMULA");

  const backup = await page.request.get("/api/account/backup");
  expect(backup.status()).toBe(200);
  const text = await backup.text();
  const json = JSON.parse(text);
  expect(json.data.customers.some((row: { name: string }) => row.name === customer.name)).toBeTruthy();
  expect(text).not.toMatch(/signedUrl|signaturePath|logoPath|service_role|access_token/i);
});
