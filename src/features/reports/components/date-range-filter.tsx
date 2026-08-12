import { CalendarRange } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ReportingDateRange } from "../types";

const options = [["this-month", "This month"], ["last-month", "Last month"], ["last-3-months", "Last 3 months"], ["last-6-months", "Last 6 months"], ["this-year", "This year"], ["custom", "Custom range"]] as const;

export function DateRangeFilter({ value, hidden = {} }: { value: ReportingDateRange; hidden?: Record<string, string | null> }) {
  return <form className="flex flex-wrap items-end gap-3" method="get">
    {Object.entries(hidden).map(([name, val]) => val ? <input key={name} type="hidden" name={name} value={val} /> : null)}
    <label className="grid gap-1.5 text-xs font-medium text-muted-foreground"><span>Date range</span><Select name="range" defaultValue={value.range}><SelectTrigger className="min-w-44"><SelectValue /></SelectTrigger><SelectContent>{options.map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent></Select></label>
    <label className="grid gap-1.5 text-xs font-medium text-muted-foreground"><span>From</span><DatePicker name="from" defaultValue={value.from} className="min-w-44" /></label>
    <label className="grid gap-1.5 text-xs font-medium text-muted-foreground"><span>To</span><DatePicker name="to" defaultValue={value.to} className="min-w-44" /></label>
    <Button type="submit" variant="outline"><CalendarRange />Apply</Button>
  </form>;
}
