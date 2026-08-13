import "server-only";
import { getAuthenticatedContext } from "@/features/settings/queries";
import type { DashboardReport, ReportInvoice, ReportParams, ReportTotal } from "./types";
import { measureServerOperation } from "@/lib/server-logger";

export const REPORT_PAGE_SIZE = 20;
const reportColumns = "id,invoice_number,status,issue_date,due_date,currency,subtotal_minor,discount_total_minor,tax_total_minor,grand_total_minor,customer_snapshot";
const emptyDashboard: DashboardReport = { statusCounts: { draft: 0, sent: 0, paid: 0, overdue: 0, cancelled: 0 }, currencyTotals: [], monthlyTotals: [], recentInvoices: [], topCustomers: [], customerCounts: { total: 0, active: 0 } };

export async function getDashboardReport(from: string, to: string): Promise<DashboardReport> {
  const { supabase } = await getAuthenticatedContext();
  const { data, error } = await supabase.rpc("invoice_dashboard_report", { date_from: from, date_to: to });
  if (error) throw new Error(`Unable to load dashboard reporting. ${error.message}`);
  return data ? data as DashboardReport : emptyDashboard;
}

function applyReportFilters<T extends { eq: (column: string, value: string) => T; gte: (column: string, value: string) => T; lte: (column: string, value: string) => T; lt: (column: string, value: string) => T }>(query: T, params: ReportParams): T {
  let next = query.gte("issue_date", params.from).lte("issue_date", params.to);
  if (params.customer) next = next.eq("customer_id", params.customer);
  if (params.currency) next = next.eq("currency", params.currency);
  if (params.status === "overdue") next = next.eq("status", "sent").lt("due_date", new Date().toISOString().slice(0, 10));
  else if (params.status === "sent") next = next.eq("status", "sent").gte("due_date", new Date().toISOString().slice(0, 10));
  else if (params.status !== "all") next = next.eq("status", params.status);
  return next;
}

export async function getInvoiceReport(params: ReportParams) {
  const { supabase, user } = await getAuthenticatedContext();
  const base = supabase.from("invoices").select(reportColumns, { count: "exact" }).eq("user_id", user.id);
  const fromRow = (params.page - 1) * REPORT_PAGE_SIZE;
  const query = applyReportFilters(base, params);
  const [{ data, error, count }, totalsResult] = await measureServerOperation("reports:invoice-list-and-totals", () => Promise.all([
    query.order("issue_date", { ascending: false }).order("invoice_number", { ascending: false }).order("id").range(fromRow, fromRow + REPORT_PAGE_SIZE - 1),
    supabase.rpc("invoice_report_totals", { date_from: params.from, date_to: params.to, status_filter: params.status === "all" ? null : params.status, customer_filter: params.customer, currency_filter: params.currency }),
  ]));
  if (error || totalsResult.error) throw new Error(`Unable to load invoice report. ${error?.message ?? totalsResult.error?.message}`);
  const invoices: ReportInvoice[] = (data ?? []).map((row) => {
    const snapshot = row.customer_snapshot as { name?: string; companyName?: string | null };
    const overdue = row.status === "sent" && row.due_date < new Date().toISOString().slice(0, 10);
    return { id: row.id, invoiceNumber: row.invoice_number, customerName: snapshot.companyName || snapshot.name || "Unknown customer", status: overdue ? "overdue" : row.status, issueDate: row.issue_date, dueDate: row.due_date, currency: row.currency, subtotalMinor: String(row.subtotal_minor), discountMinor: String(row.discount_total_minor), taxMinor: String(row.tax_total_minor), grandTotalMinor: String(row.grand_total_minor) };
  });
  return { invoices, totals: (totalsResult.data ?? []) as ReportTotal[], count: count ?? 0, pageCount: Math.max(1, Math.ceil((count ?? 0) / REPORT_PAGE_SIZE)) };
}

export async function getReportFilterOptions(from: string, to: string) {
  const { supabase, user } = await getAuthenticatedContext();
  const [customers, currencies] = await Promise.all([
    supabase.from("customers").select("id,name,company_name,is_archived").eq("user_id", user.id).order("name").order("id"),
    supabase.from("invoices").select("currency").eq("user_id", user.id).gte("issue_date", from).lte("issue_date", to).order("currency"),
  ]);
  if (customers.error || currencies.error) throw new Error("Unable to load report filters.");
  return { customers: customers.data ?? [], currencies: [...new Set((currencies.data ?? []).map((row) => row.currency))] };
}

export async function getInvoiceExportRows(params: ReportParams) {
  const { supabase, user } = await getAuthenticatedContext();
  const base = supabase.from("invoices").select(reportColumns).eq("user_id", user.id);
  const { data, error } = await applyReportFilters(base, params).order("issue_date", { ascending: false }).order("invoice_number", { ascending: false }).order("id");
  if (error) throw new Error(`Unable to export invoices. ${error.message}`);
  return data ?? [];
}
