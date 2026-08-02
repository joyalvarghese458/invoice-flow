"use server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/features/settings/queries";
import { customerIdSchema, customerSchema } from "./schemas";
import type { CustomerActionResult } from "./types";
import { logServerError } from "@/lib/server-logger";

const failure = (message: string): CustomerActionResult => ({ success: false, message });
const valuesToRow = (v: ReturnType<typeof customerSchema.parse>) => ({ name: v.name, company_name: v.companyName, email: v.email, phone: v.phone, address_line_1: v.addressLine1, address_line_2: v.addressLine2, city: v.city, state: v.state, postal_code: v.postalCode, country: v.country, tax_registration_number: v.taxRegistrationNumber, notes: v.notes });
const refresh = (id?: string) => { revalidatePath("/customers"); if (id) { revalidatePath(`/customers/${id}`); revalidatePath(`/customers/${id}/edit`); } };

export async function createCustomer(input: unknown): Promise<CustomerActionResult> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").insert({ ...valuesToRow(parsed.data), user_id: user.id }).select("id").single();
    if (error) { logServerError("CUSTOMER_CREATE_FAILED", error, { userId: user.id }); return failure("Unable to create customer."); }
    refresh(data.id); return { success: true, customerId: data.id };
  } catch (error) { logServerError("CUSTOMER_CREATE_FAILED", error); return failure("Unable to create customer."); }
}

export async function updateCustomer(id: string, input: unknown): Promise<CustomerActionResult> {
  if (!customerIdSchema.safeParse(id).success) return failure("Customer not found.");
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").update(valuesToRow(parsed.data)).eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
    if (error) { logServerError("CUSTOMER_UPDATE_FAILED", error, { userId: user.id }); return failure("Unable to update customer."); }
    if (!data) return failure("Customer not found.");
    refresh(id); return { success: true, customerId: id };
  } catch (error) { logServerError("CUSTOMER_UPDATE_FAILED", error); return failure("Unable to update customer."); }
}

async function setArchived(id: string, archived: boolean): Promise<CustomerActionResult> {
  if (!customerIdSchema.safeParse(id).success) return failure("Customer not found.");
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").update({ is_archived: archived }).eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
    if (error) { logServerError("CUSTOMER_ARCHIVE_FAILED", error, { userId: user.id, archived }); return failure(`Unable to ${archived ? "archive" : "restore"} customer.`); }
    if (!data) return failure("Customer not found.");
    refresh(id); return { success: true, customerId: id };
  } catch (error) { logServerError("CUSTOMER_ARCHIVE_FAILED", error, { archived }); return failure("Unable to update customer."); }
}
export async function archiveCustomer(id: string) { return setArchived(id, true); }
export async function restoreCustomer(id: string) { return setArchived(id, false); }

export type ImportResult = { success: boolean; message: string; imported: number; skipped: number; failed: number };
export async function importCustomers(input: unknown): Promise<ImportResult> {
  if (!Array.isArray(input) || input.length === 0 || input.length > 500) return { success: false, message: "Import must contain between 1 and 500 rows.", imported: 0, skipped: 0, failed: Array.isArray(input) ? input.length : 0 };
  const parsed = input.map((row) => customerSchema.safeParse(row)); const invalid = parsed.filter((row) => !row.success).length;
  if (invalid) return { success: false, message: `${invalid} invalid row${invalid === 1 ? "" : "s"} must be corrected before import.`, imported: 0, skipped: 0, failed: invalid };
  try {
    const { supabase, user } = await getAuthenticatedContext(); const valid = parsed.flatMap((row) => row.success ? [row.data] : []);
    const emails = valid.map((row) => row.email?.toLowerCase()).filter((value): value is string => Boolean(value));
    const existing = emails.length ? await supabase.from("customers").select("email").eq("user_id", user.id).in("email", emails) : { data: [], error: null };
    if (existing.error) throw existing.error; const existingEmails = new Set((existing.data ?? []).map((row) => row.email?.toLowerCase())); const seen = new Set<string>();
    const unique = valid.filter((row) => { const key = row.email ? `email:${row.email.toLowerCase()}` : `name:${row.name.toLowerCase()}|company:${row.companyName?.toLowerCase() ?? ""}`; if ((row.email && existingEmails.has(row.email.toLowerCase())) || seen.has(key)) return false; seen.add(key); return true; });
    const skipped = valid.length - unique.length; if (!unique.length) return { success: true, message: "No new customers to import.", imported: 0, skipped, failed: 0 };
    const { error } = await supabase.from("customers").insert(unique.map((row) => ({ ...valuesToRow(row), user_id: user.id, is_archived: false })));
    if (error) throw error; revalidatePath("/customers"); return { success: true, message: `Imported ${unique.length} customer${unique.length === 1 ? "" : "s"}.`, imported: unique.length, skipped, failed: 0 };
  } catch (error) { logServerError("CUSTOMER_IMPORT_FAILED", error, { rowCount: input.length }); return { success: false, message: "The import could not be completed. No rows were added.", imported: 0, skipped: 0, failed: input.length }; }
}
