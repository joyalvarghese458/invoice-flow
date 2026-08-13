import { getOptionalAuthenticatedContext } from "@/features/settings/queries";
import { logServerError } from "@/lib/server-logger";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
  const context = await getOptionalAuthenticatedContext();
  if (!context) return new Response("Unauthorized", { status: 401, headers });
  const { supabase, user } = context;
  const [profile, business, settings, customers, invoices, items] = await Promise.all([
    supabase.from("profiles").select("id,display_name,created_at,updated_at").eq("id", user.id).single(),
    supabase.from("business_profiles").select("id,user_id,business_name,address_line_1,address_line_2,city,state,postal_code,country,phone,email,website,tax_registration_number,bank_details,default_currency,default_tax_rate,default_notes,default_terms,created_at,updated_at").eq("user_id", user.id).single(),
    supabase.from("invoice_settings").select("id,user_id,template_style,primary_color,logo_position,invoice_prefix,next_invoice_number,date_format,currency,tax_label,show_signature,show_bank_details,created_at,updated_at").eq("user_id", user.id).single(),
    supabase.from("customers").select("id,user_id,name,company_name,email,phone,address_line_1,address_line_2,city,state,postal_code,country,tax_registration_number,notes,is_archived,created_at,updated_at").eq("user_id", user.id).order("created_at"),
    supabase.from("invoices").select("id,user_id,customer_id,invoice_number,status,issue_date,due_date,currency,subtotal_minor,tax_total_minor,discount_total_minor,grand_total_minor,notes,terms,sent_at,paid_at,cancelled_at,customer_snapshot,business_snapshot,template_snapshot,created_at,updated_at").eq("user_id", user.id).order("created_at"),
    supabase.from("invoice_items").select("id,invoice_id,user_id,position,description,quantity,unit_price_minor,tax_rate,discount_type,discount_value,subtotal_minor,discount_total_minor,tax_total_minor,line_total_minor,created_at,updated_at").eq("user_id", user.id).order("invoice_id").order("position"),
  ]);
  const failed = [profile, business, settings, customers, invoices, items].find((result) => result.error);
  if (failed?.error) { logServerError("BACKUP_EXPORT_FAILED", failed.error, { userId: user.id }); return new Response("Unable to create backup.", { status: 500, headers }); }
  const scrubbedInvoices = (invoices.data ?? []).map((invoice) => { const snapshot = { ...(invoice.business_snapshot as Record<string, unknown>) }; delete snapshot.logoPath; delete snapshot.signaturePath; return { ...invoice, business_snapshot: snapshot }; });
  const generatedAt = new Date().toISOString(); const date = generatedAt.slice(0, 10);
  const body = JSON.stringify({ export_version: 1, generated_at: generatedAt, binary_assets_included: false, data: { profile: profile.data, business_profile: business.data, invoice_settings: settings.data, customers: customers.data ?? [], invoices: scrubbedInvoices, invoice_items: items.data ?? [] } }, null, 2);
  return new Response(body, { headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="invoiceflow-backup-${date}.json"` } });
}

// test
