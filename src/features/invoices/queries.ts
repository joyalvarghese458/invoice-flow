import "server-only";
import { getAuthenticatedContext } from "@/features/settings/queries";
import { createAssetSignedUrl } from "@/features/settings/storage";
import { invoiceIdSchema, invoiceListParamsSchema } from "./schemas";
import type { BusinessSnapshot, CustomerSnapshot, Invoice, InvoiceItem, InvoiceStatus, TemplateSnapshot } from "./types";
import { getActiveCustomerOptions } from "@/features/customers/queries";
import { logServerError } from "@/lib/server-logger";

const columns = "id,customer_id,invoice_number,status,issue_date,due_date,currency,subtotal_minor,discount_total_minor,tax_total_minor,grand_total_minor,notes,terms,customer_snapshot,business_snapshot,template_snapshot,sent_at,paid_at,cancelled_at,created_at,updated_at";
const listColumns = "id,customer_id,invoice_number,status,issue_date,due_date,currency,subtotal_minor,discount_total_minor,tax_total_minor,grand_total_minor,customer_snapshot,template_snapshot,sent_at,paid_at,cancelled_at,created_at,updated_at";
const itemColumns = "id,position,description,quantity,unit_price_minor,tax_rate,discount_type,discount_value,subtotal_minor,discount_total_minor,tax_total_minor,line_total_minor";
const big = (v: unknown) => BigInt(String(v ?? 0));
const mapItem = (r: Record<string, unknown>): InvoiceItem => ({ id: r.id as string, position: Number(r.position), description: r.description as string, quantity: String(r.quantity), unitPriceMinor: big(r.unit_price_minor), taxRate: String(r.tax_rate), discountType: r.discount_type as InvoiceItem["discountType"], discountValue: String(r.discount_value), subtotalMinor: big(r.subtotal_minor), discountTotalMinor: big(r.discount_total_minor), taxTotalMinor: big(r.tax_total_minor), lineTotalMinor: big(r.line_total_minor) });
const dateFormats = new Set<TemplateSnapshot["dateFormat"]>(["dd MMM yyyy", "MM/dd/yyyy", "yyyy-MM-dd"]);
function mapTemplateSnapshot(value: unknown, invoiceId: string, currency: string): TemplateSnapshot {
  if (value && typeof value === "object" && dateFormats.has((value as TemplateSnapshot).dateFormat)) return value as TemplateSnapshot;
  logServerError("INVOICE_TEMPLATE_SNAPSHOT_MISSING", new Error("Invoice template snapshot is missing or invalid."), { invoiceId });
  return { templateStyle: "modern", primaryColor: "#2563EB", logoPosition: "left", dateFormat: "dd MMM yyyy", currency, taxLabel: "Tax", showSignature: false, showBankDetails: false };
}
const mapInvoice = (r: Record<string, unknown>, items: InvoiceItem[] = []): Invoice => ({ id: r.id as string, customerId: r.customer_id as string | null, invoiceNumber: r.invoice_number as string, status: r.status as InvoiceStatus, issueDate: r.issue_date as string, dueDate: r.due_date as string, currency: r.currency as string, subtotalMinor: big(r.subtotal_minor), discountTotalMinor: big(r.discount_total_minor), taxTotalMinor: big(r.tax_total_minor), grandTotalMinor: big(r.grand_total_minor), notes: r.notes as string | null, terms: r.terms as string | null, customerSnapshot: r.customer_snapshot as CustomerSnapshot, businessSnapshot: r.business_snapshot as BusinessSnapshot, templateSnapshot: mapTemplateSnapshot(r.template_snapshot, r.id as string, r.currency as string), sentAt: r.sent_at as string | null, paidAt: r.paid_at as string | null, cancelledAt: r.cancelled_at as string | null, createdAt: r.created_at as string, updatedAt: r.updated_at as string, items });

export function normalizeInvoiceListParams(input: Record<string, string | string[] | undefined>) { return invoiceListParamsSchema.parse({ q: Array.isArray(input.q) ? input.q[0] : input.q ?? "", status: Array.isArray(input.status) ? input.status[0] : input.status ?? "all", page: Array.isArray(input.page) ? input.page[0] : input.page ?? "1", pageSize: Array.isArray(input.pageSize) ? input.pageSize[0] : input.pageSize ?? "10" }); }
export async function getPaginatedInvoices(params: ReturnType<typeof normalizeInvoiceListParams>) {
  const { supabase, user } = await getAuthenticatedContext();
  let query = supabase.from("invoices").select(listColumns, { count: "exact" }).eq("user_id", user.id);
  if (params.status !== "all" && params.status !== "overdue") query = query.eq("status", params.status);
  if (params.status === "overdue") query = query.eq("status", "sent").lt("due_date", new Date().toISOString().slice(0, 10));
  if (params.q) { const safe = params.q.replace(/[,%()]/g, " ").trim(); if (safe) query = query.or(`invoice_number.ilike.%${safe}%,customer_snapshot->>name.ilike.%${safe}%,customer_snapshot->>companyName.ilike.%${safe}%`); }
  const from = (params.page - 1) * params.pageSize;
  const { data, error, count } = await query.order("updated_at", { ascending: false }).order("id", { ascending: true }).range(from, from + params.pageSize - 1);
  if (error) throw new Error(`Unable to load invoices. ${error.message}`);
  return { invoices: (data ?? []).map((r) => mapInvoice(r)), count: count ?? 0, pageCount: Math.max(1, Math.ceil((count ?? 0) / params.pageSize)) };
}
export async function getInvoiceById(id: string) {
  if (!invoiceIdSchema.safeParse(id).success) return null;
  const { supabase, user } = await getAuthenticatedContext();
  const [{ data, error }, { data: itemData, error: itemError }, { data: settingsData, error: settingsError }] = await Promise.all([
    supabase.from("invoices").select(columns).eq("id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("invoice_items").select(itemColumns).eq("invoice_id", id).eq("user_id", user.id).order("position"),
    supabase.from("invoice_settings").select("show_bank_details").eq("user_id", user.id).single(),
  ]);
  if (error || itemError || settingsError) throw new Error(`Unable to load invoice. ${error?.message ?? itemError?.message ?? settingsError?.message}`);
  if (!data) return null;
  const invoice = mapInvoice(data, (itemData ?? []).map(mapItem));
  return { ...invoice, templateSnapshot: { ...invoice.templateSnapshot, showBankDetails: settingsData.show_bank_details } };
}
export async function getInvoiceAssetUrls(invoice: Invoice) { const { supabase } = await getAuthenticatedContext(); return Promise.all([createAssetSignedUrl(supabase, invoice.businessSnapshot.logoPath), createAssetSignedUrl(supabase, invoice.businessSnapshot.signaturePath)]).then(([logoUrl, signatureUrl]) => ({ logoUrl, signatureUrl })); }
export async function getInvoiceEditorSetup() {
  const { supabase, user } = await getAuthenticatedContext();
  const [customers, businessResult, settingsResult] = await Promise.all([
    getActiveCustomerOptions(),
    supabase.from("business_profiles").select("business_name,address_line_1,city,country,email,default_tax_rate,default_notes,default_terms").eq("user_id", user.id).single(),
    supabase.from("invoice_settings").select("currency,template_style,primary_color,logo_position,date_format,tax_label,show_signature,show_bank_details").eq("user_id", user.id).single(),
  ]);
  if (businessResult.error || settingsResult.error) throw new Error("Unable to load invoice defaults.");
  const b = businessResult.data; const s = settingsResult.data;
  return { customers, isBusinessComplete: Boolean(b.business_name?.trim() && b.address_line_1 && b.city && b.country && b.email), defaults: { currency: s.currency, taxRate: String(b.default_tax_rate), notes: b.default_notes, terms: b.default_terms } };
}
