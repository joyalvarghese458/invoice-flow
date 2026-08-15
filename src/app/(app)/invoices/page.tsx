import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/money";
import { formatInvoiceDate } from "@/lib/dates";
import { getPaginatedInvoices, normalizeInvoiceListParams } from "@/features/invoices/queries";
import { InvoiceSearch } from "@/features/invoices/components/invoice-search";
import { InvoicePagination } from "@/features/invoices/components/invoice-pagination";
import { InvoiceStatusBadge } from "@/features/invoices/components/invoice-status-badge";
import { InvoiceRowActions } from "@/features/invoices/components/invoice-row-actions";
import { measureServerOperation } from "@/lib/server-logger";

export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = normalizeInvoiceListParams(await searchParams);
  const data = await measureServerOperation("invoices:list", () => getPaginatedInvoices(params));
  return <div className="space-y-7">
    <PageHeader title="Invoices" description="Create, find, and track every invoice." action={<Button asChild><Link href="/invoices/new" prefetch={false}><FilePlus2 />New invoice</Link></Button>} />
    <InvoiceSearch q={params.q} status={params.status} />
    <Card className="overflow-hidden py-0">{!data.invoices.length ? <EmptyState icon={FileText} title="No invoices found" description={params.q || params.status !== "all" ? "Try changing your search or filter." : "Create your first invoice to start billing."} action={<Button variant="outline" asChild><Link href="/invoices/new" prefetch={false}>Create invoice</Link></Button>} /> : <>
      <div className="hidden md:block"><Table><TableHeader><TableRow><TableHead className="w-20">Sl. No</TableHead><TableHead>Invoice</TableHead><TableHead>Customer</TableHead><TableHead>Issued</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Total</TableHead><TableHead>Updated</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{data.invoices.map((invoice, index) => <TableRow key={invoice.id}><TableCell className="text-muted-foreground tabular-nums">{index + 1}</TableCell><TableCell className="font-medium">{invoice.invoiceNumber}</TableCell><TableCell>{invoice.customerSnapshot.companyName || invoice.customerSnapshot.name}</TableCell><TableCell>{formatInvoiceDate(invoice.issueDate, invoice.templateSnapshot.dateFormat)}</TableCell><TableCell>{formatInvoiceDate(invoice.dueDate, invoice.templateSnapshot.dateFormat)}</TableCell><TableCell><InvoiceStatusBadge status={invoice.status} dueDate={invoice.dueDate} /></TableCell><TableCell className="text-right font-medium tabular-nums">{formatCurrency(invoice.grandTotalMinor, invoice.currency)}</TableCell><TableCell>{formatInvoiceDate(invoice.updatedAt.slice(0, 10))}</TableCell><TableCell><InvoiceRowActions invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} /></TableCell></TableRow>)}</TableBody></Table></div>
      <div className="divide-y md:hidden">{data.invoices.map((invoice, index) => <div key={invoice.id} className="space-y-2 p-4"><div className="flex justify-between gap-3"><span className="flex items-center gap-2"><span className="text-xs text-muted-foreground tabular-nums">#{index + 1}</span><b>{invoice.invoiceNumber}</b></span><InvoiceStatusBadge status={invoice.status} dueDate={invoice.dueDate} /></div><p>{invoice.customerSnapshot.companyName || invoice.customerSnapshot.name}</p><div className="flex justify-between text-sm text-muted-foreground"><span>Due {formatInvoiceDate(invoice.dueDate, invoice.templateSnapshot.dateFormat)}</span><b className="text-foreground tabular-nums">{formatCurrency(invoice.grandTotalMinor, invoice.currency)}</b></div><InvoiceRowActions invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} /></div>)}</div>
    </>}</Card>
    <InvoicePagination page={params.page} pageCount={data.pageCount} pageSize={params.pageSize} q={params.q} status={params.status} />
  </div>;
}
