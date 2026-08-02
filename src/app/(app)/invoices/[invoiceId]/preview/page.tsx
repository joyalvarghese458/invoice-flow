import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getInvoiceAssetUrls, getInvoiceById } from "@/features/invoices/queries";
import { InvoiceDocument } from "@/features/invoices/components/invoice-document";
import { InvoiceDocumentActions } from "@/features/invoices/components/invoice-document-actions";
import { AutoPrint } from "@/features/invoices/components/auto-print";

export default async function PreviewPage({ params, searchParams }: { params: Promise<{ invoiceId: string }>; searchParams: Promise<{ print?: string }> }) {
  const invoice = await getInvoiceById((await params).invoiceId);
  if (!invoice) notFound();
  const assets = await getInvoiceAssetUrls(invoice);
  return <div className="invoice-preview space-y-5"><AutoPrint enabled={(await searchParams).print === "1"} /><div className="flex flex-wrap items-center justify-between gap-3 print:hidden"><Button variant="outline" asChild><Link href={`/invoices/${invoice.id}`}><ArrowLeft />Back</Link></Button><InvoiceDocumentActions invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} printMode="current" /></div><InvoiceDocument invoice={invoice} {...assets} /></div>;
}
