import { z } from "zod";

const amount = z.string().trim().regex(/^\d+(?:\.\d{1,6})?$/, "Enter a valid amount").refine((value) => Number(value) > 0, "Amount must be greater than zero");
export const expenseSchema = z.object({
  teamMemberId: z.string().uuid("Select a team member"),
  description: z.string().trim().min(1, "Description is required").max(500),
  currency: z.string().trim().regex(/^[A-Z]{3}$/, "Select a currency"),
  amount,
  expenseDate: z.string().date("Date is required"),
});
export const teamMemberSchema = z.object({ name: z.string().trim().min(1, "Name is required").max(100) });
export const expenseIdSchema = z.string().uuid();
export type ExpenseInput = z.input<typeof expenseSchema>;
