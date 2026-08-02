import { createClient } from "@/lib/supabase/server";
import { normalizeReportParams } from "@/features/reports/params";
import { getInvoiceExportRows } from "@/features/reports/queries";
import { minorUnitsToDecimal } from "@/lib/money";

export const dynamic = "force-dynamic";

function safeCell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return new Response("Unauthorized", { status: 401, headers: { "Cache-Control": "private, no-store" } });
  const url = new URL(request.url);
  const raw: Record<string, string | undefined> = {};
  url.searchParams.forEach((value, key) => { raw[key] = value; });
  const params = normalizeReportParams(raw);
  try {
    const rows = await getInvoiceExportRows(params);
    const header = ["Invoice number", "Customer", "Company", "Status", "Issue date", "Due date", "Currency", "Subtotal", "Discount", "Tax", "Grand total"];
    const today = new Date().toISOString().slice(0, 10);
    const lines = [header.map(safeCell).join(","), ...rows.map((row) => {
      const snapshot = row.customer_snapshot as { name?: string; companyName?: string | null };
      const status = row.status === "sent" && row.due_date < today ? "overdue" : row.status;
      const amount = (minor: string | number) => minorUnitsToDecimal(BigInt(minor), row.currency);
      return [row.invoice_number, snapshot.name ?? "Unknown customer", snapshot.companyName ?? "", status, row.issue_date, row.due_date, row.currency, amount(row.subtotal_minor), amount(row.discount_total_minor), amount(row.tax_total_minor), amount(row.grand_total_minor)].map(safeCell).join(",");
    })];
    const filename = `invoice-report_${params.from}_to_${params.to}.csv`;
    return new Response(`\uFEFF${lines.join("\r\n")}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new Response("Unable to export invoice report.", { status: 500, headers: { "Cache-Control": "private, no-store" } });
  }
}
