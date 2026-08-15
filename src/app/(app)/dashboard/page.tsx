import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AlertCircle, CircleDollarSign, Clock3, FilePlus2, FileText, Receipt, ReceiptText, TrendingUp, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isBusinessProfileComplete } from "@/features/settings/queries";
import { normalizeDateRange, reportSearchParams } from "@/features/reports/params";
import { getDashboardReport } from "@/features/reports/queries";
import { DateRangeFilter } from "@/features/reports/components/date-range-filter";
import { DashboardMetricCard } from "@/features/reports/components/dashboard-metric-card";
import { StatusBreakdown } from "@/features/reports/components/status-breakdown";
import { RecentInvoices } from "@/features/reports/components/recent-invoices";
import { TopCustomers } from "@/features/reports/components/top-customers";
import { getDashboardExpenseSummary } from "@/features/expenses/queries";
import { createServerTraceId, logServerTiming, logServerTimingMarker, measureServerOperation, startServerTiming } from "@/lib/server-logger";
import { getDashboardDiagnostics } from "@/lib/dashboard-diagnostics";

const InvoiceTrendChart = dynamic(() => import("@/features/reports/components/invoice-trend-chart").then((module) => module.InvoiceTrendChart), { loading: () => <div className="h-72 animate-pulse rounded-lg bg-muted" role="status"><span className="sr-only">Loading chart</span></div> });

export const metadata: Metadata = { title: "Dashboard" };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export default function DashboardPage({ searchParams }: { searchParams: SearchParams }) { return <div className="space-y-7"><PageHeader title="Dashboard" description="Revenue, outstanding balances, and invoice activity without mixing currencies." action={<Button asChild><Link href="/invoices/new" prefetch={false}><FilePlus2 />Create invoice</Link></Button>} /><Suspense fallback={<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading dashboard metrics">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-xl bg-muted" />)}</div>}><DashboardContent searchParams={searchParams} /></Suspense></div>; }

async function DashboardContent({ searchParams }: { searchParams: SearchParams }) {
  const renderStartedAt = startServerTiming();
  const diagnostics = await getDashboardDiagnostics();
  const timingDetails = diagnostics ?? { traceId: createServerTraceId() };
  logServerTimingMarker("dashboard:render-start", timingDetails);
  const dates = normalizeDateRange(await searchParams);
  const [complete, report, expenses] = await measureServerOperation("dashboard:data-total", () => Promise.all([
    measureServerOperation("dashboard:business-completeness", () => isBusinessProfileComplete(), timingDetails),
    measureServerOperation("dashboard:report", () => getDashboardReport(dates.from, dates.to), timingDetails),
    measureServerOperation("dashboard:expense-totals", () => getDashboardExpenseSummary(dates.from, dates.to), timingDetails),
  ]), timingDetails);
  const shapeCounters = {
    currencyCount: new Set([...report.currencyTotals.map((item) => item.currency), ...expenses.totals.map((item) => item.currency)]).size,
    monthlyPointCount: report.monthlyTotals.length,
    recentInvoiceCount: report.recentInvoices.length,
    topCustomerCount: report.topCustomers.length,
  };
  logServerTiming("dashboard:data-ready", renderStartedAt, { ...timingDetails, ...shapeCounters });
  const amounts = (key: "totalInvoicedMinor" | "paidMinor" | "outstandingMinor" | "overdueMinor") => report.currencyTotals.filter((item) => BigInt(item[key]) !== 0n).map((item) => ({ currency: item.currency, minor: item[key] }));
  const dashboardCurrencies = [...new Set([...report.currencyTotals.map((item) => item.currency), ...expenses.totals.map((item) => item.currency)])].sort();
  const netCashFlow = dashboardCurrencies.map((currency) => { const paid = BigInt(report.currencyTotals.find((item) => item.currency === currency)?.paidMinor ?? "0"); const spent = BigInt(expenses.totals.find((item) => item.currency === currency)?.minor ?? "0"); return { currency, minor: (paid - spent).toString() }; }).filter((item) => BigInt(item.minor) !== 0n);
  const reportParams = { ...dates, status: "all" as const, customer: null, currency: null, page: 1, pageSize: 10 };
  const reportsHref = `/reports?${reportSearchParams(reportParams)}`;
  const content = <div className="space-y-7">
    {!complete && <div role="status" className="flex flex-col gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><div className="flex items-start gap-3"><AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true"/><div><p className="font-medium">Complete your business profile before creating your first invoice.</p><p className="mt-1 text-sm opacity-80">Add your company name, address, country, and contact email.</p></div></div><Button asChild variant="outline" className="shrink-0 bg-background"><Link href="/settings/business">Complete Profile</Link></Button></div>}
    <Card><CardContent className="p-4"><DateRangeFilter value={dates} /></CardContent></Card>
    {dashboardCurrencies.length > 1 && <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">Multiple currencies are shown separately. No exchange-rate conversion is applied.</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"><DashboardMetricCard label="Total invoiced" icon={FileText} amounts={amounts("totalInvoicedMinor")} detail={`${report.currencyTotals.reduce((sum, item) => sum + item.invoiceCount, 0)} sent or paid invoices`} /><DashboardMetricCard label="Paid" icon={CircleDollarSign} amounts={amounts("paidMinor")} detail={`${report.statusCounts.paid} paid invoices`} /><DashboardMetricCard label="Expenses" icon={Receipt} amounts={expenses.totals} detail={`${expenses.count} ${expenses.count === 1 ? "expense" : "expenses"} in this period`} /><DashboardMetricCard label="Net cash flow" icon={TrendingUp} amounts={netCashFlow} detail="Paid revenue minus expenses" /><DashboardMetricCard label="Outstanding" icon={Clock3} amounts={amounts("outstandingMinor")} detail={`${report.statusCounts.sent + report.statusCounts.overdue} sent invoices`} /><DashboardMetricCard label="Overdue" icon={ReceiptText} amounts={amounts("overdueMinor")} detail={`${report.statusCounts.overdue} past due`} /><DashboardMetricCard label="Draft invoices" icon={FileText} value={report.statusCounts.draft} /><DashboardMetricCard label="Customers" icon={Users} value={report.customerCounts.total} detail={`${report.customerCounts.active} active`} /></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"><Card><CardHeader><CardTitle>Monthly invoice trend</CardTitle><p className="text-sm text-muted-foreground">Issue-date totals for invoiced, paid, and outstanding amounts.</p></CardHeader><CardContent><InvoiceTrendChart data={report.monthlyTotals} /></CardContent></Card><Card><CardHeader><CardTitle>Status breakdown</CardTitle><p className="text-sm text-muted-foreground">Overdue is derived from sent invoices past due.</p></CardHeader><CardContent><StatusBreakdown counts={report.statusCounts} /></CardContent></Card></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(320px,2fr)]"><Card className="overflow-hidden"><CardHeader><CardTitle>Recent invoices</CardTitle></CardHeader><RecentInvoices invoices={report.recentInvoices} reportsHref={reportsHref} /></Card><Card className="overflow-hidden"><CardHeader><CardTitle>Top customers</CardTitle><p className="text-sm text-muted-foreground">Ranked by non-cancelled invoice count; values remain currency-separated.</p></CardHeader><TopCustomers customers={report.topCustomers} /></Card></div>
  </div>;
  logServerTiming("dashboard:render-pre-return", renderStartedAt, { ...timingDetails, ...shapeCounters });
  logServerTiming("dashboard:total", renderStartedAt, { ...timingDetails, ...shapeCounters });
  return content;
}
