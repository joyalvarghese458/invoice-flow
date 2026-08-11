import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrencyAmountList } from "@/features/reports/components/currency-amount-list";
import { ExportCsvButton } from "@/features/reports/components/export-csv-button";
import { ReportFilters } from "@/features/reports/components/report-filters";
import { ReportPagination } from "@/features/reports/components/report-pagination";
import { ReportTable } from "@/features/reports/components/report-table";
import { normalizeReportParams, reportSearchParams } from "@/features/reports/params";
import { getInvoiceReport, getReportFilterOptions } from "@/features/reports/queries";

export const metadata: Metadata = { title: "Reports" };
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const blockFallback = <div className="h-36 animate-pulse rounded-xl bg-muted" role="status"><span className="sr-only">Loading report section</span></div>;

export default function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  return <div className="space-y-7"><PageHeader title="Invoice reports" description="Filter, review, and export owner-scoped invoice records." action={<Suspense fallback={null}><ReportExport searchParams={searchParams} /></Suspense>} /><Suspense fallback={blockFallback}><ReportFilterSection searchParams={searchParams} /></Suspense><Suspense fallback={blockFallback}><ReportResults searchParams={searchParams} /></Suspense></div>;
}

async function ReportExport({ searchParams }: { searchParams: SearchParams }) {
  const params = normalizeReportParams(await searchParams);
  const exportParams = reportSearchParams(params, { page: null });
  return <ExportCsvButton href={`/api/reports/invoices.csv?${exportParams}`} />;
}

async function ReportFilterSection({ searchParams }: { searchParams: SearchParams }) { const params = normalizeReportParams(await searchParams); const options = await getReportFilterOptions(params.from, params.to); return <Card><CardContent className="p-4"><ReportFilters params={params} customers={options.customers} currencies={options.currencies}/></CardContent></Card>; }

async function ReportResults({ searchParams }: { searchParams: SearchParams }) { const params = normalizeReportParams(await searchParams); const report = await getInvoiceReport(params); return <>{report.totals.length > 1 && <p className="rounded-lg border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">Totals contain multiple currencies and are intentionally shown separately. No conversion is applied.</p>}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5"><Card><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">Invoices</CardTitle></CardHeader><CardContent className="text-2xl font-semibold tabular-nums">{report.count}</CardContent></Card>{(["subtotalMinor", "discountMinor", "taxMinor", "grandTotalMinor"] as const).map((key) => <Card key={key}><CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground">{{ subtotalMinor: "Subtotal", discountMinor: "Discount", taxMinor: "Tax", grandTotalMinor: "Grand total" }[key]}</CardTitle></CardHeader><CardContent className="text-xl font-semibold"><CurrencyAmountList amounts={report.totals.map((total) => ({ currency: total.currency, minor: total[key] }))}/></CardContent></Card>)}</div><p className="text-xs text-muted-foreground">Financial aggregates include sent and paid invoices only; draft and cancelled records remain visible in the table when selected.</p><Card className="overflow-hidden"><ReportTable invoices={report.invoices}/></Card><ReportPagination params={params} pageCount={report.pageCount}/></>; }
