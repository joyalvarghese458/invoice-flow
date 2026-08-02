import { formatCurrency } from "@/lib/money";

export function CurrencyAmountList({ amounts, empty = "—" }: { amounts: Array<{ currency: string; minor: string }>; empty?: string }) {
  if (!amounts.length) return <span className="text-muted-foreground">{empty}</span>;
  return <span className="grid gap-0.5">{amounts.map((amount) => <span key={amount.currency} className="whitespace-nowrap tabular-nums"><span className="mr-1 text-xs font-medium text-muted-foreground">{amount.currency}</span>{formatCurrency(BigInt(amount.minor), amount.currency)}</span>)}</span>;
}
