import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "cancelled";
const styles: Record<InvoiceStatus, string> = { draft: "bg-muted text-muted-foreground", sent: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300", paid: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", overdue: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300", cancelled: "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300" };
export function StatusBadge({ status }: { status: InvoiceStatus }) { return <Badge variant="secondary" className={cn("capitalize shadow-none", styles[status])}>{status}</Badge>; }
