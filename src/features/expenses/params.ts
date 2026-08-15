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
  const pageSize = z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])).catch(10).parse(first(input.pageSize));
  const splitPage = z.coerce.number().int().positive().catch(1).parse(first(input.splitPage));
  const splitPageSize = z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])).catch(10).parse(first(input.splitPageSize));
  const rawSplitMember = first(input.splitMember);
  const splitMember = z.string().uuid().safeParse(rawSplitMember).success ? rawSplitMember! : null;
  const tab = z.enum(["expenses", "split"]).catch("expenses").parse(first(input.tab));
  return { ...dates, q, currency, teamMember, page, pageSize, splitPage, splitPageSize, splitMember, tab };
}
export function expenseSearchParams(params: ExpenseParams, overrides: Partial<ExpenseParams> = {}) {
  const value = { ...params, ...overrides }; const search = new URLSearchParams({ range: value.range, from: value.from, to: value.to });
  if (value.q) search.set("q", value.q); if (value.currency) search.set("currency", value.currency); if (value.teamMember) search.set("teamMember", value.teamMember); if (value.page > 1) search.set("page", String(value.page));
  if (value.pageSize !== 10) search.set("pageSize", String(value.pageSize)); if (value.splitPage > 1) search.set("splitPage", String(value.splitPage)); if (value.splitPageSize !== 10) search.set("splitPageSize", String(value.splitPageSize)); if (value.splitMember) search.set("splitMember", value.splitMember); if (value.tab === "split") search.set("tab", "split");
  return search.toString();
}
