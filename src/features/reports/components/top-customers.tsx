import Link from "next/link";
import { Users } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { CurrencyAmountList } from "./currency-amount-list";
import type { TopCustomer } from "../types";

export function TopCustomers({ customers }: { customers: TopCustomer[] }) {
  if (!customers.length) return <EmptyState icon={Users} title="No customer activity" description="Customer rankings appear after non-cancelled invoices are created." />;
  return <div className="divide-y">{customers.map((customer, index) => <div key={`${customer.customerId}-${index}`} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center"><div className="min-w-0"><p className="truncate font-medium">{customer.customerId ? <Link className="hover:underline" href={`/customers/${customer.customerId}`} prefetch={false}>{customer.customerName}</Link> : customer.customerName}</p>{customer.companyName && <p className="truncate text-sm text-muted-foreground">{customer.companyName}</p>}<p className="mt-1 text-xs text-muted-foreground">{customer.invoiceCount} invoice{customer.invoiceCount === 1 ? "" : "s"}</p></div><div><p className="mb-1 text-xs text-muted-foreground">Invoiced</p><CurrencyAmountList amounts={customer.amounts.map((amount) => ({ currency: amount.currency, minor: amount.invoicedMinor }))} /></div><div><p className="mb-1 text-xs text-muted-foreground">Paid</p><CurrencyAmountList amounts={customer.amounts.map((amount) => ({ currency: amount.currency, minor: amount.paidMinor }))} /></div></div>)}</div>;
}
