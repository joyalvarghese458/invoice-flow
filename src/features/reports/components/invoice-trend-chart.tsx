"use client";
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency } from "@/lib/money";
import type { MonthlyTotal } from "../types";

function currencyDigits(currency: string) { return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2; }
function decimal(minor: string, currency: string) { return Number(BigInt(minor)) / 10 ** currencyDigits(currency); }
export function InvoiceTrendChart({ data }: { data: MonthlyTotal[] }) {
  const currencies = [...new Set(data.map((item) => item.currency))];
  if (!currencies.length) return <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">No financial invoice activity in this period.</div>;
  return <div className="grid gap-7" aria-label="Monthly invoice trends by currency">{currencies.map((currency) => {
    const rows = data.filter((item) => item.currency === currency).map((item) => ({ month: item.month, invoiced: decimal(item.totalInvoicedMinor, currency), paid: decimal(item.paidMinor, currency), outstanding: decimal(item.outstandingMinor, currency) }));
    return <section key={currency} aria-label={`${currency} monthly trend`}><p className="mb-3 text-sm font-semibold">{currency}</p><div className="h-72 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={rows} margin={{ left: 4, right: 8, top: 8, bottom: 0 }} accessibilityLayer><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} /><YAxis tickLine={false} axisLine={false} width={65} fontSize={12} tickFormatter={(value) => new Intl.NumberFormat("en", { notation: "compact" }).format(value)} /><Tooltip formatter={(value) => formatCurrency(BigInt(Math.round(Number(value) * 10 ** currencyDigits(currency))), currency)} /><Legend /><Area type="monotone" dataKey="invoiced" name="Total invoiced" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.12} /><Area type="monotone" dataKey="paid" name="Paid" stroke="#16a34a" fill="#16a34a" fillOpacity={0.1} /><Area type="monotone" dataKey="outstanding" name="Outstanding" stroke="#d97706" fill="#d97706" fillOpacity={0.08} /></AreaChart></ResponsiveContainer></div></section>;
  })}</div>;
}
