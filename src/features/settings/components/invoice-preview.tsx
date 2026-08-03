import { formatInvoiceDate } from "@/lib/dates";
import { InvoicePreview as SharedInvoicePreview } from "@/features/invoices/components/invoice-preview";
import type { InvoicePresentation } from "@/features/invoices/presentation";
import type { BusinessProfile, InvoiceSettings } from "../types";

export function InvoicePreview({ business, settings }: { business: BusinessProfile; settings: InvoiceSettings }) {
  const sampleDate = "2026-08-02";
  const model: InvoicePresentation = {
    invoiceNumber: `${settings.invoicePrefix}${settings.nextInvoiceNumber}`,
    status: "DRAFT",
    issueDate: formatInvoiceDate(sampleDate, settings.dateFormat),
    dueDate: formatInvoiceDate("2026-08-16", settings.dateFormat),
    currency: settings.currency,
    template: settings,
    business: {
      businessName: business.businessName || "Your Business", logoPath: null,
      addressLine1: business.addressLine1, addressLine2: business.addressLine2, city: business.city,
      state: business.state, postalCode: business.postalCode, country: business.country,
      phone: business.phone, email: business.email, website: business.website,
      taxRegistrationNumber: business.taxRegistrationNumber,
      bankDetails: JSON.stringify({ bankName: business.bankName || "Bank name", accountName: business.accountName, accountNumber: business.accountNumber, iban: business.iban || "IBAN", swiftCode: business.swiftCode }),
      signaturePath: null,
    },
    customer: { name: "Sample Customer", companyName: "Example Company", email: "customer@example.com", phone: null, addressLine1: "Customer address", addressLine2: null, city: null, state: null, postalCode: null, country: null, taxRegistrationNumber: null },
    items: [{ key: "sample", description: "Professional services", quantity: "1", unitPrice: `${settings.currency} 1,000`, discount: `${settings.currency} 0`, tax: `${settings.currency} 50`, total: `${settings.currency} 1,050` }],
    totals: { subtotal: `${settings.currency} 1,000`, discount: `${settings.currency} 0`, tax: `${settings.currency} 50`, grandTotal: `${settings.currency} 1,050` },
    notes: null, terms: null, logoUrl: business.logoUrl, signatureUrl: business.signatureUrl,
  };

  return <SharedInvoicePreview model={model} variant={settings.templateStyle} compact nativeImages />;
}
