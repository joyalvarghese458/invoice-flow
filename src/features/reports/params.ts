import { endOfMonth, endOfYear, format, isValid, parseISO, startOfMonth, startOfYear, subMonths } from "date-fns";
import { z } from "zod";
import type { ReportParams, ReportingDateRange } from "./types";

const rangeKeys = ["this-month", "last-month", "last-3-months", "last-6-months", "this-year", "custom"] as const;
const statuses = ["all", "draft", "sent", "paid", "overdue", "cancelled"] as const;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
const iso = (date: Date) => format(date, "yyyy-MM-dd");
const validIsoDate = (value?: string) => Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value)) && iso(parseISO(value)) === value);

export function normalizeDateRange(input: Record<string, string | string[] | undefined>, now = new Date()): ReportingDateRange {
  const parsedRange = z.enum(rangeKeys).catch("last-6-months").parse(first(input.range));
  let from: Date;
  let to: Date;
  switch (parsedRange) {
    case "this-month": from = startOfMonth(now); to = endOfMonth(now); break;
    case "last-month": { const month = subMonths(now, 1); from = startOfMonth(month); to = endOfMonth(month); break; }
    case "last-3-months": from = startOfMonth(subMonths(now, 2)); to = endOfMonth(now); break;
    case "this-year": from = startOfYear(now); to = endOfYear(now); break;
    case "custom": {
      const rawFrom = first(input.from); const rawTo = first(input.to);
      if (validIsoDate(rawFrom) && validIsoDate(rawTo) && rawFrom! <= rawTo!) return { range: "custom", from: rawFrom!, to: rawTo! };
      from = startOfMonth(subMonths(now, 5)); to = endOfMonth(now); break;
    }
    default: from = startOfMonth(subMonths(now, 5)); to = endOfMonth(now);
  }
  return { range: parsedRange === "custom" ? "last-6-months" : parsedRange, from: iso(from), to: iso(to) };
}

export function normalizeReportParams(input: Record<string, string | string[] | undefined>): ReportParams {
  const dates = normalizeDateRange(input);
  const status = z.enum(statuses).catch("all").parse(first(input.status));
  const customerValue = first(input.customer);
  const customer = z.string().uuid().safeParse(customerValue).success ? customerValue! : null;
  const rawCurrency = first(input.currency)?.toUpperCase();
  const currency = rawCurrency && /^[A-Z]{3}$/.test(rawCurrency) ? rawCurrency : null;
  const page = z.coerce.number().int().positive().catch(1).parse(first(input.page));
  const pageSize = z.coerce.number().pipe(z.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])).catch(10).parse(first(input.pageSize));
  return { ...dates, status, customer, currency, page, pageSize };
}

export function reportSearchParams(params: ReportParams, overrides: Partial<Record<keyof ReportParams, string | number | null>> = {}) {
  const values = { ...params, ...overrides };
  const search = new URLSearchParams({ range: String(values.range), from: String(values.from), to: String(values.to) });
  if (values.status !== "all") search.set("status", String(values.status));
  if (values.customer) search.set("customer", String(values.customer));
  if (values.currency) search.set("currency", String(values.currency));
  if (Number(values.page) > 1) search.set("page", String(values.page));
  if (Number(values.pageSize) !== 10) search.set("pageSize", String(values.pageSize));
  return search;
}
