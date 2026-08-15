import { z } from "zod";

const optionalText = (max: number) => z.preprocess(
  (value) => typeof value === "string" && value.trim() === "" ? null : value,
  z.string().trim().max(max, `Must be ${max} characters or fewer`).nullable(),
);

export const customerSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required").max(160, "Name must be 160 characters or fewer"),
  companyName: optionalText(160),
  email: z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().email("Enter a valid email address").max(254).nullable(),
  ),
  phone: z.preprocess(
    (value) => typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().max(50).regex(/^[0-9 +()\-]+$/, "Use digits, spaces, +, parentheses, or hyphens").nullable(),
  ),
  addressLine1: optionalText(200), addressLine2: optionalText(200), city: optionalText(100),
  state: optionalText(100), postalCode: optionalText(30), country: optionalText(100),
  taxRegistrationNumber: optionalText(100), notes: optionalText(5000),
});

export const customerIdSchema = z.string().uuid();
export const customerListParamsSchema = z.object({
  q: z.string().trim().max(100).catch(""),
  status: z.enum(["active", "archived", "all"]).catch("active"),
  page: z.coerce.number().int().positive().catch(1),
  pageSize: z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])).catch(10),
});

export type CustomerInput = z.input<typeof customerSchema>;
export type CustomerValues = z.output<typeof customerSchema>;
export type CustomerListParams = z.output<typeof customerListParamsSchema>;
