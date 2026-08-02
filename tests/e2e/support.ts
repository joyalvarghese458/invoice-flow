import { expect, type Page } from "@playwright/test";

export type TestUser = { email: string; password: string };

export function userFromEnv(name: "A" | "B"): TestUser | null {
  const email = process.env[`E2E_USER_${name}_EMAIL`];
  const password = process.env[`E2E_USER_${name}_PASSWORD`];
  return email && password ? { email, password } : null;
}

export async function login(page: Page, user: TestUser) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password", { exact: true }).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function logout(page: Page) {
  await page.goto("/settings/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

export const unique = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export async function createCustomer(page: Page, name = unique("E2E Customer")) {
  await page.goto("/customers/new");
  await page.getByLabel("Customer name").fill(name);
  await page.getByLabel("Email").fill(`${name.replace(/[^a-z0-9]/gi, "").toLowerCase()}@example.test`);
  await page.getByRole("button", { name: "Create customer" }).click();
  await expect(page).toHaveURL(/\/customers\/[0-9a-f-]+$/);
  return { name, id: page.url().split("/").at(-1)! };
}

export async function createDraftInvoice(page: Page, customerName: string) {
  await page.goto("/invoices/new");
  await page.getByRole("combobox").first().click();
  await page.getByRole("option", { name: new RegExp(customerName) }).click();
  await page.getByLabel("Description").fill(unique("Consulting"));
  await page.getByLabel("Quantity").fill("2");
  await page.getByLabel("Unit price").fill("100");
  await page.getByLabel("Discount").last().fill("10");
  await page.getByLabel("Tax %").fill("5");
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+$/);
  const id = page.url().split("/").at(-1)!;
  const invoiceNumber = (await page.getByRole("heading", { level: 1 }).textContent())!.trim();
  return { id, invoiceNumber };
}
