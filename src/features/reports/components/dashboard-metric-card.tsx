import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CurrencyAmountList } from "./currency-amount-list";

export function DashboardMetricCard({ label, icon: Icon, amounts, value, detail }: { label: string; icon: LucideIcon; amounts?: Array<{ currency: string; minor: string }>; value?: number; detail?: string }) {
  return <Card><CardContent className="flex min-h-32 items-start justify-between gap-3 p-5"><div className="min-w-0"><p className="text-sm text-muted-foreground">{label}</p><div className="mt-2 text-xl font-semibold sm:text-2xl">{amounts ? <CurrencyAmountList amounts={amounts} empty="No activity" /> : <span className="tabular-nums">{value ?? 0}</span>}</div>{detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}</div><span className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary"><Icon className="size-5" aria-hidden="true" /></span></CardContent></Card>;
}
