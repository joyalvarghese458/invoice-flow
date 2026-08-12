import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getInvoiceAssetUrls, getInvoiceById } from "@/features/invoices/queries";
import { createInvoicePresentation } from "@/features/invoices/presentation";
import { AddressLabel } from "@/features/invoices/components/address-label";
import { AddressLabelActions } from "@/features/invoices/components/address-label-actions";

export default async function AddressLabelPage({ params }: { params: Promise<{ invoiceId: string }> }) {
  const invoice = await getInvoiceById((await params).invoiceId);
  if (!invoice) notFound();
  const assets = await getInvoiceAssetUrls(invoice);
  const model = createInvoicePresentation(invoice, { logoUrl: assets.logoUrl });
  return <div className="label-preview space-y-5"><div className="flex flex-wrap items-center justify-between gap-3 print:hidden"><Button variant="outline" asChild><Link href={`/invoices/${invoice.id}`}><ArrowLeft />Back to invoice</Link></Button><AddressLabelActions invoiceId={invoice.id} invoiceNumber={invoice.invoiceNumber} /></div><AddressLabel model={model} /></div>;
}
