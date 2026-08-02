import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, Pencil } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getInvoiceById } from "@/features/invoices/queries";
import { InvoiceStatusBadge } from "@/features/invoices/components/invoice-status-badge";
import { InvoiceLifecycleActions } from "@/features/invoices/components/invoice-lifecycle-actions";
import { InvoiceDocumentActions } from "@/features/invoices/components/invoice-document-actions";
import { formatCurrency } from "@/lib/money";
import { formatInvoiceDate } from "@/lib/dates";

export default async function InvoicePage({ params }: { params: Promise<{ invoiceId: string }> }) {
  const invoice = await getInvoiceById((await params).invoiceId);
  if (!invoice) notFound();
  const editable = invoice.status === "draft";
  return <div className="space-y-6">
    <Button variant="ghost" asChild><Link href="/invoices"><ArrowLeft />Back to invoices</Link></Button>
    <PageHeader title={invoice.invoiceNumber} description={`${invoice.customerSnapshot.name} · ${formatInvoiceDate(invoice.issueDate, invoice.templateSnapshot.dateFormat)}`} action={<div className="flex gap-2">{editable && <Button variant="outline" asChild><Link href={`/invoices/${invoice.id}/edit`}><Pencil />Edit</Link></Button>}<Button variant="outline" asChild><Link href={`/invoices/${invoice.id}/preview`}><Eye />Preview</Link></Button></div>} />
    <InvoiceDocumentActions invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} />
    <div className="flex items-center justify-between"><InvoiceStatusBadge status={invoice.status} dueDate={invoice.dueDate} /><InvoiceLifecycleActions id={invoice.id} status={invoice.status} dueDate={invoice.dueDate} /></div>
    <div className="grid gap-6 lg:grid-cols-3"><Card className="lg:col-span-2"><CardHeader><CardTitle>Items</CardTitle></CardHeader><CardContent className="space-y-3">{invoice.items.map((item) => <div key={item.id} className="grid grid-cols-[1fr_auto] gap-3 border-b pb-3"><div><b>{item.description}</b><p className="text-sm text-muted-foreground">{item.quantity} × {formatCurrency(item.unitPriceMinor, invoice.currency)} · {item.taxRate}% {invoice.templateSnapshot.taxLabel}</p></div><b>{formatCurrency(item.lineTotalMinor, invoice.currency)}</b></div>)}</CardContent></Card><Card><CardHeader><CardTitle>Total</CardTitle></CardHeader><CardContent className="space-y-3"><Line label="Subtotal" value={formatCurrency(invoice.subtotalMinor, invoice.currency)} /><Line label="Discount" value={formatCurrency(invoice.discountTotalMinor, invoice.currency)} /><Line label={invoice.templateSnapshot.taxLabel} value={formatCurrency(invoice.taxTotalMinor, invoice.currency)} /><div className="border-t pt-3 text-lg font-bold"><Line label="Grand total" value={formatCurrency(invoice.grandTotalMinor, invoice.currency)} /></div></CardContent></Card></div>
    <div className="grid gap-6 md:grid-cols-2"><Card><CardHeader><CardTitle>Customer snapshot</CardTitle></CardHeader><CardContent><b>{invoice.customerSnapshot.name}</b><p>{invoice.customerSnapshot.companyName}</p><p className="text-sm text-muted-foreground">{invoice.customerSnapshot.email}<br />{invoice.customerSnapshot.phone}</p></CardContent></Card><Card><CardHeader><CardTitle>Business snapshot</CardTitle></CardHeader><CardContent><b>{invoice.businessSnapshot.businessName}</b><p className="text-sm text-muted-foreground">{invoice.businessSnapshot.email}<br />{invoice.businessSnapshot.phone}</p></CardContent></Card></div>
    {invoice.notes && <Card><CardHeader><CardTitle>Notes</CardTitle></CardHeader><CardContent className="whitespace-pre-wrap">{invoice.notes}</CardContent></Card>}{invoice.terms && <Card><CardHeader><CardTitle>Terms</CardTitle></CardHeader><CardContent className="whitespace-pre-wrap">{invoice.terms}</CardContent></Card>}
  </div>;
}
const Line = ({ label, value }: { label: string; value: string }) => <div className="flex justify-between"><span>{label}</span><span>{value}</span></div>;
