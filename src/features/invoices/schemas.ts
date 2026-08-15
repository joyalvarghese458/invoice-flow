import { z } from "zod";

const optionalText = (max: number) => z.preprocess(
  (value) => typeof value === "string" && value.trim() === "" ? null : value,
  z.string().trim().max(max).nullable(),
);
const decimal = (label: string, maxDecimals = 4) => z.string().trim().regex(new RegExp(`^\\d+(?:\\.\\d{1,${maxDecimals}})?$`), `${label} must be a non-negative number with up to ${maxDecimals} decimals`);

export const invoiceItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(500),
  quantity: decimal("Quantity").refine((v) => Number(v) > 0, "Quantity must be greater than zero"),
  unitPrice: decimal("Unit price", 6),
  taxRate: decimal("Tax rate").refine((v) => Number(v) <= 100, "Tax rate cannot exceed 100"),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: decimal("Discount"),
}).superRefine((item, ctx) => {
  if (item.discountType === "percentage" && Number(item.discountValue) > 100) ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Percentage discount cannot exceed 100" });
  if (item.discountType === "fixed" && Number(item.discountValue) > Number(item.quantity) * Number(item.unitPrice)) ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Fixed discount cannot exceed the line subtotal" });
});

export const invoiceSchema = z.object({
  customerId: z.string().uuid("Select a customer"),
  issueDate: z.string().date("Issue date is required"),
  dueDate: z.preprocess((v) => v === "" ? null : v, z.string().date().nullable()),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Use a three-letter uppercase currency code"),
  notes: optionalText(5000), terms: optionalText(10000),
  items: z.array(invoiceItemSchema).min(1, "Add at least one item").max(200),
}).superRefine((invoice, ctx) => {
  if (invoice.dueDate && invoice.dueDate < invoice.issueDate) ctx.addIssue({ code: "custom", path: ["dueDate"], message: "Due date cannot be earlier than issue date" });
});

export const invoiceIdSchema = z.string().uuid();
export const invoiceListParamsSchema = z.object({ q: z.string().trim().max(100).catch(""), status: z.enum(["all", "draft", "sent", "paid", "overdue", "cancelled"]).catch("all"), page: z.coerce.number().int().positive().catch(1), pageSize: z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])).catch(10) });
export type InvoiceFormValues = z.input<typeof invoiceSchema>;
export type ValidInvoiceValues = z.output<typeof invoiceSchema>;
