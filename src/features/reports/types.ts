import type { InvoiceStatus } from "@/features/invoices/types";

export type DateRangeKey = "this-month" | "last-month" | "last-3-months" | "last-6-months" | "this-year" | "custom";
export type ReportingDateRange = { range: DateRangeKey; from: string; to: string };
export type AmountByCurrency = { currency: string; totalInvoicedMinor: string; paidMinor: string; outstandingMinor: string; overdueMinor: string; invoiceCount: number };
export type MonthlyTotal = { month: string; currency: string; totalInvoicedMinor: string; paidMinor: string; outstandingMinor: string };
export type RecentInvoice = { id: string; invoiceNumber: string; customerName: string; issueDate: string; dueDate: string; status: InvoiceStatus; currency: string; grandTotalMinor: string };
export type TopCustomer = { customerId: string | null; customerName: string; companyName: string | null; invoiceCount: number; amounts: Array<{ currency: string; invoicedMinor: string; paidMinor: string }> };
export type DashboardReport = {
  statusCounts: Record<InvoiceStatus, number>;
  currencyTotals: AmountByCurrency[];
  monthlyTotals: MonthlyTotal[];
  recentInvoices: RecentInvoice[];
  topCustomers: TopCustomer[];
  customerCounts: { total: number; active: number };
};
export type ReportStatus = InvoiceStatus | "all";
export type ReportParams = ReportingDateRange & { status: ReportStatus; customer: string | null; currency: string | null; page: number; pageSize: number };
export type ReportInvoice = { id: string; invoiceNumber: string; customerName: string; status: InvoiceStatus; issueDate: string; dueDate: string; currency: string; subtotalMinor: string; discountMinor: string; taxMinor: string; grandTotalMinor: string };
export type ReportTotal = { currency: string; subtotalMinor: string; discountMinor: string; taxMinor: string; grandTotalMinor: string; invoiceCount: number };
