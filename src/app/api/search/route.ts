import { getOptionalAuthenticatedContext } from "@/features/settings/queries";
import { logServerError } from "@/lib/server-logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" };
  const context = await getOptionalAuthenticatedContext();
  if (!context) return Response.json({ customers: [], invoices: [] }, { status: 401, headers });
  const { supabase, user } = context;
  const raw = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (raw.length < 2 || raw.length > 100) return Response.json({ customers: [], invoices: [] }, { headers });
  const query = raw.replace(/[,%()]/g, " ").trim();
  if (query.length < 2) return Response.json({ customers: [], invoices: [] }, { headers });
  const [customersResult, invoicesResult] = await Promise.all([
    supabase.from("customers").select("id,name,company_name,email,phone").eq("user_id", user.id).or(`name.ilike.%${query}%,company_name.ilike.%${query}%,email.ilike.%${query}%,phone.ilike.%${query}%`).order("updated_at", { ascending: false }).limit(6),
    supabase.from("invoices").select("id,invoice_number,status,grand_total_minor,currency,customer_snapshot").eq("user_id", user.id).or(`invoice_number.ilike.%${query}%,customer_snapshot->>name.ilike.%${query}%,customer_snapshot->>companyName.ilike.%${query}%`).order("updated_at", { ascending: false }).limit(6),
  ]);
  if (customersResult.error || invoicesResult.error) { logServerError("GLOBAL_SEARCH_FAILED", customersResult.error ?? invoicesResult.error, { userId: user.id }); return Response.json({ error: "Search is temporarily unavailable.", code: "GLOBAL_SEARCH_FAILED" }, { status: 500, headers }); }
  return Response.json({ customers: customersResult.data ?? [], invoices: invoicesResult.data ?? [] }, { headers });
}
