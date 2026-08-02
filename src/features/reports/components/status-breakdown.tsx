import { Badge } from "@/components/ui/badge";
import type { InvoiceStatus } from "@/features/invoices/types";

const statuses: Array<{ key: InvoiceStatus; label: string; color: string }> = [
  { key: "draft", label: "Draft", color: "bg-slate-500" }, { key: "sent", label: "Sent", color: "bg-blue-500" },
  { key: "paid", label: "Paid", color: "bg-emerald-600" }, { key: "overdue", label: "Overdue", color: "bg-amber-600" },
  { key: "cancelled", label: "Cancelled", color: "bg-rose-600" },
];
export function StatusBreakdown({ counts }: { counts: Record<InvoiceStatus, number> }) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  if (!total) return <p className="py-12 text-center text-sm text-muted-foreground">No invoices in this period.</p>;
  return <div className="space-y-4">{statuses.map((status) => { const count = counts[status.key]; const percent = total ? count / total * 100 : 0; return <div key={status.key}><div className="mb-1.5 flex items-center justify-between text-sm"><span className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${status.color}`} />{status.label}</span><Badge variant="secondary">{count}</Badge></div><div className="h-2 overflow-hidden rounded-full bg-muted" aria-label={`${status.label}: ${count} invoices`}><div className={`h-full rounded-full ${status.color}`} style={{ width: `${percent}%` }} /></div></div>; })}</div>;
}
