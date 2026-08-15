import type { ExpenseInput, SplitExpenseInput } from "./schemas";

export type TeamMember = { id: string; name: string; createdAt: string };
export type Expense = { id: string; teamMemberId: string; teamMemberName: string; description: string; currency: string; amountMinor: string; expenseDate: string; createdAt: string; updatedAt: string; confirmed: boolean | null };
export type ExpenseParams = { q: string; currency: string | null; teamMember: string | null; range: "this-month" | "last-month" | "last-3-months" | "last-6-months" | "this-year" | "custom"; from: string; to: string; page: number; pageSize: number; splitPage: number; splitPageSize: number; splitMember: string | null; tab: "expenses" | "split" };
export type ExpenseActionResult = { success: true; expenseId: string; message: string } | { success: false; message: string; fieldErrors?: Partial<Record<keyof ExpenseInput, string[]>> };
export type TeamMemberActionResult = { success: true; teamMember: TeamMember } | { success: false; message: string; fieldErrors?: { name?: string[] } };
export type SplitExpense = { id: string; expenseId: string; paidByMemberId: string; paidByMemberName: string; description: string; currency: string; amountMinor: string; expenseDate: string; allocations: Array<{ teamMemberId: string; teamMemberName: string; amountMinor: string; paidAmountMinor: string | null }> };
export type SplitExpenseActionResult = { success: true; splitExpenseId: string; message: string } | { success: false; message: string; fieldErrors?: Partial<Record<keyof SplitExpenseInput, string[]>> };
