import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReportingDateRange } from "../types";

const options = [
  ["this-month", "This month"], ["last-month", "Last month"], ["last-3-months", "Last 3 months"],
  ["last-6-months", "Last 6 months"], ["this-year", "This year"], ["custom", "Custom range"],
] as const;

export function DateRangeFilter({ value, hidden = {} }: { value: ReportingDateRange; hidden?: Record<string, string | null> }) {
  return <form className="flex flex-wrap items-end gap-2" method="get">
    {Object.entries(hidden).map(([name, val]) => val ? <input key={name} type="hidden" name={name} value={val} /> : null)}
    <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span>Date range</span><select name="range" defaultValue={value.range} className="h-9 rounded-lg border bg-background px-3 text-sm text-foreground"><option value="this-month">This month</option>{options.slice(1).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
    <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span>From</span><input className="h-9 rounded-lg border bg-background px-3 text-sm text-foreground" type="date" name="from" defaultValue={value.from} /></label>
    <label className="grid gap-1 text-xs font-medium text-muted-foreground"><span>To</span><input className="h-9 rounded-lg border bg-background px-3 text-sm text-foreground" type="date" name="to" defaultValue={value.to} /></label>
    <Button type="submit" variant="outline"><CalendarRange />Apply</Button>
  </form>;
}
