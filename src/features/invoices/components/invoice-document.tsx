import { createInvoicePresentation } from "../presentation";
import type { Invoice } from "../types";
import { InvoicePreview } from "./invoice-preview";

export function InvoiceDocument({ invoice, logoUrl, signatureUrl }: { invoice: Invoice; logoUrl?: string | null; signatureUrl?: string | null }) {
  const model = createInvoicePresentation(invoice, { logoUrl, signatureUrl });
  return <InvoicePreview model={model} variant={invoice.templateSnapshot.templateStyle} />;
}
