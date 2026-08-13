import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatInvoiceDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/money";
import type { RecentInvoice } from "../types";

export function RecentInvoices({ invoices, reportsHref }: { invoices: RecentInvoice[]; reportsHref: string }) {
  if (!invoices.length) return <EmptyState icon={FileText} title="No invoices in this period" description="Invoices you create will appear here." action={<Button variant="outline" asChild><Link href="/invoices/new" prefetch={false}>Create invoice</Link></Button>} />;
  return <><div className="hidden overflow-x-auto md:block"><Table><TableHeader><TableRow><TableHead>Invoice</TableHead><TableHead>Customer</TableHead><TableHead>Issued</TableHead><TableHead>Due</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader><TableBody>{invoices.map((invoice) => <TableRow key={invoice.id}><TableCell><Link className="font-medium hover:underline" href={`/invoices/${invoice.id}`} prefetch={false}>{invoice.invoiceNumber}</Link></TableCell><TableCell>{invoice.customerName}</TableCell><TableCell>{formatInvoiceDate(invoice.issueDate)}</TableCell><TableCell>{formatInvoiceDate(invoice.dueDate)}</TableCell><TableCell><StatusBadge status={invoice.status} /></TableCell><TableCell className="text-right tabular-nums">{formatCurrency(BigInt(invoice.grandTotalMinor), invoice.currency)}</TableCell></TableRow>)}</TableBody></Table></div><div className="divide-y md:hidden">{invoices.map((invoice) => <Link key={invoice.id} href={`/invoices/${invoice.id}`} prefetch={false} className="block space-y-2 p-4"><div className="flex items-center justify-between gap-3"><b>{invoice.invoiceNumber}</b><StatusBadge status={invoice.status} /></div><p className="text-sm">{invoice.customerName}</p><div className="flex justify-between text-sm text-muted-foreground"><span>Due {formatInvoiceDate(invoice.dueDate)}</span><strong className="text-foreground">{formatCurrency(BigInt(invoice.grandTotalMinor), invoice.currency)}</strong></div></Link>)}</div><div className="border-t p-4 text-right"><Button variant="ghost" asChild><Link href={reportsHref}>View all invoices</Link></Button></div></>;
}
