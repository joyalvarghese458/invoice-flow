export type AssetKind = "logo" | "signature";

export type BankDetails = {
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  iban: string | null;
  swiftCode: string | null;
};

export type BusinessProfile = {
  businessName: string;
  logoUrl: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  taxRegistrationNumber: string | null;
  bankName: string | null;
  accountName: string | null;
  accountNumber: string | null;
  iban: string | null;
  swiftCode: string | null;
  signatureUrl: string | null;
  defaultNotes: string | null;
  defaultTerms: string | null;
};

export type InvoiceSettings = {
  templateStyle: "modern" | "classic" | "minimal";
  primaryColor: string;
  invoicePrefix: string;
  nextInvoiceNumber: number;
  currency: string;
  dateFormat: "dd MMM yyyy" | "MM/dd/yyyy" | "yyyy-MM-dd";
  taxLabel: string;
  logoPosition: "left" | "center" | "right";
  showSignature: boolean;
  showBankDetails: boolean;
};

export type ActionResult = { success: true } | { success: false; message: string; fieldErrors?: Record<string, string[]> };
export type AssetActionResult = ActionResult & { url?: string | null };
