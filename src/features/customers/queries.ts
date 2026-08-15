import "server-only";
import { getAuthenticatedContext } from "@/features/settings/queries";
import { customerIdSchema, customerListParamsSchema, type CustomerListParams } from "./schemas";
import type { Customer, CustomerListItem, CustomerOption } from "./types";
import { measureServerOperation } from "@/lib/server-logger";

const listColumns = "id,name,company_name,email,phone,country,is_archived,updated_at";
const detailColumns = "id,name,company_name,email,phone,address_line_1,address_line_2,city,state,postal_code,country,tax_registration_number,notes,is_archived,created_at,updated_at";
const mapList = (row: Record<string, unknown>): CustomerListItem => ({ id: row.id as string, name: row.name as string, companyName: row.company_name as string | null, email: row.email as string | null, phone: row.phone as string | null, country: row.country as string | null, isArchived: row.is_archived as boolean, updatedAt: row.updated_at as string });
const mapCustomer = (row: Record<string, unknown>): Customer => ({ ...mapList(row), addressLine1: row.address_line_1 as string | null, addressLine2: row.address_line_2 as string | null, city: row.city as string | null, state: row.state as string | null, postalCode: row.postal_code as string | null, taxRegistrationNumber: row.tax_registration_number as string | null, notes: row.notes as string | null, createdAt: row.created_at as string });

export function normalizeCustomerListParams(input: Record<string, string | string[] | undefined>): CustomerListParams {
  return customerListParamsSchema.parse({ q: Array.isArray(input.q) ? input.q[0] : input.q ?? "", status: Array.isArray(input.status) ? input.status[0] : input.status ?? "active", page: Array.isArray(input.page) ? input.page[0] : input.page ?? "1", pageSize: Array.isArray(input.pageSize) ? input.pageSize[0] : input.pageSize ?? "10" });
}

export async function getPaginatedCustomers(params: CustomerListParams) {
  const { supabase, user } = await getAuthenticatedContext();
  let query = supabase.from("customers").select(listColumns, { count: "exact" }).eq("user_id", user.id);
  if (params.status !== "all") query = query.eq("is_archived", params.status === "archived");
  if (params.q) {
    const safe = params.q.replace(/[,%()]/g, " ").trim();
    if (safe) query = query.or(`name.ilike.%${safe}%,company_name.ilike.%${safe}%,email.ilike.%${safe}%,phone.ilike.%${safe}%`);
  }
  const from = (params.page - 1) * params.pageSize;
  const { data, error, count } = await measureServerOperation("customers:list", () => query.order("updated_at", { ascending: false }).order("id", { ascending: true }).range(from, from + params.pageSize - 1));
  if (error) throw new Error(`Unable to load customers. ${error.message}`);
  return { customers: (data ?? []).map((row) => mapList(row)), count: count ?? 0, pageCount: Math.max(1, Math.ceil((count ?? 0) / params.pageSize)) };
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  if (!customerIdSchema.safeParse(id).success) return null;
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("customers").select(detailColumns).eq("id", id).eq("user_id", user.id).maybeSingle();
  if (error) throw new Error(`Unable to load customer. ${error.message}`);
  return data ? mapCustomer(data) : null;
}

export async function getActiveCustomerOptions(): Promise<CustomerOption[]> {
  const { supabase, user } = await getAuthenticatedContext();
  const { data, error } = await supabase.from("customers").select("id,name,company_name,email").eq("user_id", user.id).eq("is_archived", false).order("name").order("id");
  if (error) throw new Error(`Unable to load customer options. ${error.message}`);
  return (data ?? []).map((row) => ({ id: row.id, name: row.name, companyName: row.company_name, email: row.email }));
}
