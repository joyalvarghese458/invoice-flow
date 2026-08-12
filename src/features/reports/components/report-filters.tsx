import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ReportParams } from "../types";

const ranges = [["this-month", "This month"], ["last-month", "Last month"], ["last-3-months", "Last 3 months"], ["last-6-months", "Last 6 months"], ["this-year", "This year"], ["custom", "Custom range"]] as const;
const statuses = [["all", "All statuses"], ["draft", "Draft"], ["sent", "Sent"], ["paid", "Paid"], ["overdue", "Overdue"], ["cancelled", "Cancelled"]] as const;

export function ReportFilters({ params, customers, currencies }: { params: ReportParams; customers: Array<{ id: string; name: string; company_name: string | null; is_archived: boolean }>; currencies: string[] }) {
  const field = "grid gap-1.5 text-xs font-medium text-muted-foreground";
  return <form method="get" className="grid gap-4 md:grid-cols-2 xl:grid-cols-6 xl:items-end">
    <label className={field}><span>Date range</span><Select name="range" defaultValue={params.range}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent>{ranges.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></label>
    <label className={field}><span>From</span><DatePicker name="from" defaultValue={params.from} /></label>
    <label className={field}><span>To</span><DatePicker name="to" defaultValue={params.to} /></label>
    <label className={field}><span>Status</span><Select name="status" defaultValue={params.status}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent>{statuses.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></label>
    <label className={field}><span>Customer</span><Select name="customer" defaultValue={params.customer ?? "all"}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All customers</SelectItem>{customers.map((customer) => <SelectItem key={customer.id} value={customer.id}>{customer.company_name || customer.name}{customer.is_archived ? " (archived)" : ""}</SelectItem>)}</SelectContent></Select></label>
    <label className={field}><span>Currency</span><Select name="currency" defaultValue={params.currency ?? "all"}><SelectTrigger className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All currencies</SelectItem>{currencies.map((currency) => <SelectItem key={currency} value={currency}>{currency}</SelectItem>)}</SelectContent></Select></label>
    <div className="flex gap-2 xl:col-span-6 xl:justify-end"><Button type="submit">Apply filters</Button><Button type="button" variant="outline" asChild><a href="/reports">Reset</a></Button></div>
  </form>;
}
