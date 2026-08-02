import { format, isBefore, isValid, parse, startOfDay } from "date-fns";
export const supportedDateFormats = ["dd MMM yyyy", "MM/dd/yyyy", "yyyy-MM-dd"] as const;
export type InvoiceDateFormat = (typeof supportedDateFormats)[number];
export function formatInvoiceDate(date: Date | string, dateFormat: InvoiceDateFormat = "dd MMM yyyy"): string { const parsed = typeof date === "string" ? new Date(`${date}T00:00:00`) : date; return isValid(parsed) ? format(parsed, dateFormat) : ""; }
export function parseInvoiceDate(value: string, dateFormat: InvoiceDateFormat = "dd MMM yyyy"): Date | null { const parsed = parse(value, dateFormat, new Date()); return isValid(parsed) && format(parsed, dateFormat) === value ? parsed : null; }
export function isInvoiceOverdue(dueDate: Date | string, status: string, today = new Date()): boolean { if (["paid", "cancelled"].includes(status)) return false; const due = typeof dueDate === "string" ? new Date(`${dueDate}T00:00:00`) : dueDate; return isValid(due) && isBefore(startOfDay(due), startOfDay(today)); }
