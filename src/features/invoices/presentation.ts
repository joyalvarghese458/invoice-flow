import { formatInvoiceDate } from "@/lib/dates";
import { formatCurrency } from "@/lib/money";
import { displayInvoiceStatus } from "./components/invoice-status-badge";
import type { Invoice } from "./types";

export type InvoicePresentation = {
  invoiceNumber: string;
  status: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  template: Invoice["templateSnapshot"];
  business: Invoice["businessSnapshot"];
  customer: Invoice["customerSnapshot"];
  items: Array<{ key: string; description: string; quantity: string; unitPrice: string; discount: string; tax: string; total: string }>;
  totals: { subtotal: string; discount: string; tax: string; grandTotal: string };
  notes: string | null;
  terms: string | null;
  logoUrl?: string | null;
  signatureUrl?: string | null;
};

export function createInvoicePresentation(invoice: Invoice, assets: { logoUrl?: string | null; signatureUrl?: string | null } = {}): InvoicePresentation {
  const money = (value: bigint) => formatCurrency(value, invoice.currency);
  const template = invoice.templateSnapshot;
  return {
    invoiceNumber: invoice.invoiceNumber,
    status: displayInvoiceStatus(invoice.status, invoice.dueDate).toUpperCase(),
    issueDate: formatInvoiceDate(invoice.issueDate, template.dateFormat),
    dueDate: formatInvoiceDate(invoice.dueDate, template.dateFormat),
    currency: invoice.currency,
    template,
    business: invoice.businessSnapshot,
    customer: invoice.customerSnapshot,
    items: invoice.items.map((item) => ({
      key: item.id ?? String(item.position), description: item.description, quantity: item.quantity,
      unitPrice: money(item.unitPriceMinor), discount: money(item.discountTotalMinor),
      tax: money(item.taxTotalMinor), total: money(item.lineTotalMinor),
    })),
    totals: { subtotal: money(invoice.subtotalMinor), discount: money(invoice.discountTotalMinor), tax: money(invoice.taxTotalMinor), grandTotal: money(invoice.grandTotalMinor) },
    notes: invoice.notes, terms: invoice.terms, ...assets,
  };
}

export function formatAddress(value: { addressLine1: string | null; addressLine2: string | null; city: string | null; state: string | null; postalCode: string | null; country: string | null }) {
  return [value.addressLine1, value.addressLine2, value.city, value.state, value.postalCode, value.country].filter(Boolean).join(", ");
}

export function formatPostalAddressLines(value: { addressLine1: string | null; addressLine2: string | null; city: string | null; state: string | null; postalCode: string | null; country: string | null }) {
  const locality = [value.city, value.state].filter(Boolean).join(", ");
  const localityWithPostalCode = [locality, value.postalCode].filter(Boolean).join(" ");
  return [value.addressLine1, value.addressLine2, localityWithPostalCode, value.country].filter((line): line is string => Boolean(line?.trim()));
}

export function formatBankDetails(value: string | null) {
  if (!value) return "";
  try { return Object.values(JSON.parse(value) as Record<string, string | null>).filter(Boolean).join("\n"); }
  catch { return value; }
}
