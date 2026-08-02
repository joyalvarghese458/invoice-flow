import { StatusBadge } from "@/components/shared/status-badge";
import { isInvoiceOverdue } from "@/lib/dates";
import type { InvoiceStatus } from "../types";
export function displayInvoiceStatus(status: InvoiceStatus, dueDate: string): InvoiceStatus { return isInvoiceOverdue(dueDate, status) && status === "sent" ? "overdue" : status; }
export function InvoiceStatusBadge({ status, dueDate }: { status: InvoiceStatus; dueDate: string }) { return <StatusBadge status={displayInvoiceStatus(status, dueDate)} />; }
