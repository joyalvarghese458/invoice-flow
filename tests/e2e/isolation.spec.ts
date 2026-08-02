import { expect, test } from "@playwright/test";
import { createCustomer, createDraftInvoice, login, logout, unique, userFromEnv } from "./support";

test("two users remain isolated by RLS across UI, PDF, search and exports", async ({ page }) => {
  const userA = userFromEnv("A"), userB = userFromEnv("B");
  test.skip(!userA || !userB, "Both isolated E2E users are required");
  await login(page, userA!);
  const customer = await createCustomer(page, unique("RLS-A"));
  const invoice = await createDraftInvoice(page, customer.name);
  await logout(page);

  await login(page, userB!);
  await page.goto(`/customers?q=${encodeURIComponent(customer.name)}`);
  await expect(page.getByText(customer.name)).toHaveCount(0);
  await page.goto(`/customers/${customer.id}`);
  await expect(page.getByText(/not found/i)).toBeVisible();
  await page.goto(`/invoices?q=${encodeURIComponent(invoice.invoiceNumber)}`);
  await expect(page.getByText(invoice.invoiceNumber)).toHaveCount(0);
  await page.goto(`/invoices/${invoice.id}`);
  await expect(page.getByText(/not found/i)).toBeVisible();
  expect((await page.request.get(`/api/invoices/${invoice.id}/pdf`)).status()).toBe(404);
  const csvB = await (await page.request.get("/api/reports/invoices.csv")).text();
  expect(csvB).not.toContain(invoice.invoiceNumber);
  const backupB = await (await page.request.get("/api/account/backup")).text();
  expect(backupB).not.toContain(customer.name);
  await logout(page);

  await login(page, userA!);
  await page.goto(`/customers/${customer.id}`);
  await expect(page.getByText(customer.name)).toBeVisible();
  await page.goto(`/invoices/${invoice.id}`);
  await expect(page.getByText(invoice.invoiceNumber)).toBeVisible();
});
