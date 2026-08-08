import { z } from "zod";
import { normalizeDateRange } from "@/features/reports/params";
import type { ExpenseParams } from "./types";

const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
export function normalizeExpenseParams(input: Record<string, string | string[] | undefined>): ExpenseParams {
  const dates = normalizeDateRange(input);
  const q = z.string().trim().max(100).catch("").parse(first(input.q));
  const rawCurrency = first(input.currency)?.toUpperCase();
  const currency = rawCurrency && /^[A-Z]{3}$/.test(rawCurrency) ? rawCurrency : null;
  const rawMember = first(input.teamMember);
  const teamMember = z.string().uuid().safeParse(rawMember).success ? rawMember! : null;
  const page = z.coerce.number().int().positive().catch(1).parse(first(input.page));
  return { ...dates, q, currency, teamMember, page };
}
export function expenseSearchParams(params: ExpenseParams, overrides: Partial<ExpenseParams> = {}) {
  const value = { ...params, ...overrides }; const search = new URLSearchParams({ range: value.range, from: value.from, to: value.to });
  if (value.q) search.set("q", value.q); if (value.currency) search.set("currency", value.currency); if (value.teamMember) search.set("teamMember", value.teamMember); if (value.page > 1) search.set("page", String(value.page));
  return search.toString();
}
