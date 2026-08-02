"use server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedContext } from "@/features/settings/queries";
import { customerIdSchema, customerSchema } from "./schemas";
import type { CustomerActionResult } from "./types";

const failure = (message: string): CustomerActionResult => ({ success: false, message });
const valuesToRow = (v: ReturnType<typeof customerSchema.parse>) => ({ name: v.name, company_name: v.companyName, email: v.email, phone: v.phone, address_line_1: v.addressLine1, address_line_2: v.addressLine2, city: v.city, state: v.state, postal_code: v.postalCode, country: v.country, tax_registration_number: v.taxRegistrationNumber, notes: v.notes });
const refresh = (id?: string) => { revalidatePath("/customers"); if (id) { revalidatePath(`/customers/${id}`); revalidatePath(`/customers/${id}/edit`); } };

export async function createCustomer(input: unknown): Promise<CustomerActionResult> {
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").insert({ ...valuesToRow(parsed.data), user_id: user.id }).select("id").single();
    if (error) return failure(`Unable to create customer. ${error.message}`);
    refresh(data.id); return { success: true, customerId: data.id };
  } catch (error) { return failure(error instanceof Error ? error.message : "Unable to create customer."); }
}

export async function updateCustomer(id: string, input: unknown): Promise<CustomerActionResult> {
  if (!customerIdSchema.safeParse(id).success) return failure("Customer not found.");
  const parsed = customerSchema.safeParse(input);
  if (!parsed.success) return { success: false, message: "Please correct the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").update(valuesToRow(parsed.data)).eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
    if (error) return failure(`Unable to update customer. ${error.message}`);
    if (!data) return failure("Customer not found.");
    refresh(id); return { success: true, customerId: id };
  } catch (error) { return failure(error instanceof Error ? error.message : "Unable to update customer."); }
}

async function setArchived(id: string, archived: boolean): Promise<CustomerActionResult> {
  if (!customerIdSchema.safeParse(id).success) return failure("Customer not found.");
  try {
    const { supabase, user } = await getAuthenticatedContext();
    const { data, error } = await supabase.from("customers").update({ is_archived: archived }).eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
    if (error) return failure(`Unable to ${archived ? "archive" : "restore"} customer. ${error.message}`);
    if (!data) return failure("Customer not found.");
    refresh(id); return { success: true, customerId: id };
  } catch (error) { return failure(error instanceof Error ? error.message : "Unable to update customer."); }
}
export async function archiveCustomer(id: string) { return setArchived(id, true); }
export async function restoreCustomer(id: string) { return setArchived(id, false); }
