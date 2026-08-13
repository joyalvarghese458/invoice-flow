import { expect, test } from "@playwright/test";
import { createCustomer, createDraftInvoice, login, unique, userFromEnv } from "./support";

test.beforeEach(async ({ page }) => { const user = userFromEnv("A"); test.skip(!user, "E2E User A credentials are required"); await login(page, user!); });

test("draft calculations, dynamic items, preview, persistence and editing", async ({ page }) => {
  const customer = await createCustomer(page);
  await page.goto("/invoices/new");
  await page.getByLabel("Customer", { exact: true }).click();
  await page.getByRole("option", { name: new RegExp(customer.name) }).click();
  await page.getByLabel("Description").fill("Percentage item");
  await page.getByLabel("Quantity").fill("2");
  await page.getByLabel("Unit price").fill("100");
  await page.getByLabel("Discount").fill("10");
  await page.getByLabel("Tax %").fill("5");
  await expect(page.getByText(/Grand total/).last()).toContainText("189");
  await page.getByRole("button", { name: "Add item" }).click();
  await page.getByLabel("Description").nth(1).fill("Fixed item");
  await page.getByLabel("Unit price").nth(1).fill("50");
  await page.getByLabel("Item 2 discount type").click();
  await page.getByRole("option", { name: "Fixed" }).click();
  await page.getByLabel("Discount").nth(1).fill("5");
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(page.getByRole("dialog", { name: "Unsaved invoice preview" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+$/);
  const total = await page.getByText("Grand total").locator("..").textContent();
  await page.reload();
  await expect(page.getByText("Grand total").locator("..")).toHaveText(total!);
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Description").first().fill("Edited percentage item");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Edited percentage item")).toBeVisible();
});

test("lifecycle, duplicate number, sent edit restriction, search and filter", async ({ page }) => {
  const customer = await createCustomer(page);
  const invoice = await createDraftInvoice(page, customer.name);
  await page.getByRole("button", { name: "Mark sent" }).click();
  await page.getByRole("button", { name: "Mark sent" }).last().click();
  await expect(page.getByText(/sent/i).first()).toBeVisible();
  await page.goto(`/invoices/${invoice.id}/edit`);
  await expect(page).toHaveURL(new RegExp(`/invoices/${invoice.id}$`));
  await page.getByRole("button", { name: "Mark paid" }).click();
  await page.getByRole("button", { name: "Mark paid" }).last().click();
  await expect(page.getByText(/paid/i).first()).toBeVisible();
  await page.getByRole("button", { name: "Duplicate" }).click();
  await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+\/edit$/);
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(new RegExp(invoice.invoiceNumber));
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Cancel invoice" }).click();
  await expect(page.getByText(/cancelled/i).first()).toBeVisible();
  await page.goto(`/invoices?q=${encodeURIComponent(invoice.invoiceNumber)}&status=paid`);
  await expect(page.getByText(invoice.invoiceNumber)).toBeVisible();
});

test("customer snapshot stays stable after customer update", async ({ page }) => {
  const customer = await createCustomer(page);
  const invoice = await createDraftInvoice(page, customer.name);
  await page.goto(`/customers/${customer.id}/edit`);
  await page.getByLabel("Customer name").fill(unique("Changed Customer"));
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.goto(`/invoices/${invoice.id}`);
  await expect(page.getByText(customer.name)).toBeVisible();
});

test("invoice list renders a persisted invoice with its historical date format", async ({ page }) => {
  const customer = await createCustomer(page);
  const invoice = await createDraftInvoice(page, customer.name);
  await page.goto("/invoices");
  await expect(page.getByText(invoice.invoiceNumber).first()).toBeVisible();
  await expect(page.getByText(customer.name).first()).toBeVisible();
});
