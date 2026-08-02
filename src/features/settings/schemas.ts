import { z } from "zod";

const optionalText = (max: number) => z.preprocess(
  (value) => typeof value === "string" && value.trim() === "" ? null : value,
  z.string().trim().max(max).nullable(),
);

export const taxRateSchema = z.coerce.number().min(0, "Tax must be at least 0").max(100, "Tax cannot exceed 100");

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(1, "Company name is required").max(160),
  addressLine1: optionalText(200), addressLine2: optionalText(200), city: optionalText(100),
  state: optionalText(100), postalCode: optionalText(30), country: optionalText(100), phone: optionalText(50),
  email: z.preprocess((v) => typeof v === "string" && v.trim() === "" ? null : v, z.string().trim().email("Enter a valid email").max(254).nullable()),
  website: z.preprocess((v) => typeof v === "string" && v.trim() === "" ? null : v, z.string().trim().url("Enter a complete URL, including https://").max(500).nullable()),
  taxRegistrationNumber: optionalText(100), bankName: optionalText(160), accountName: optionalText(160),
  accountNumber: optionalText(100), iban: optionalText(100), swiftCode: optionalText(50),
  defaultNotes: optionalText(5000), defaultTerms: optionalText(10000),
});

export const invoiceSettingsSchema = z.object({
  templateStyle: z.enum(["modern", "classic", "minimal"]),
  primaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, "Use a 6-digit hex color"),
  invoicePrefix: z.string().trim().min(1, "Invoice prefix is required").max(20).regex(/^[A-Za-z0-9/_-]+$/, "Use letters, numbers, /, - or _"),
  nextInvoiceNumber: z.coerce.number().int().positive("Invoice number must be positive").safe(),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Use 3 uppercase letters"),
  dateFormat: z.enum(["dd MMM yyyy", "MM/dd/yyyy", "yyyy-MM-dd"]),
  taxLabel: z.string().trim().min(1, "Tax label is required").max(40),
  logoPosition: z.enum(["left", "center", "right"]), showSignature: z.boolean(), showBankDetails: z.boolean(),
});

export const imageFileSchema = z.custom<File>((value) => value instanceof File, "Choose an image").superRefine((file, ctx) => {
  if (file.size > 5 * 1024 * 1024) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Image must be 5 MB or smaller" });
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Use a PNG, JPEG, or WebP image" });
});

export type BusinessProfileInput = z.input<typeof businessProfileSchema>;
export type InvoiceSettingsInput = z.input<typeof invoiceSettingsSchema>;
