import type { Metadata } from "next";
import { getInvoiceSettings } from "@/features/settings/queries";
import { ExpensesScreen } from "@/features/expenses/components/expenses-screen";
import { normalizeExpenseParams } from "@/features/expenses/params";
import { getExpenseCurrencies, getExpenses, getTeamMembers } from "@/features/expenses/queries";

export const metadata: Metadata = { title: "Expenses" };
export default async function ExpensesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { const params = normalizeExpenseParams(await searchParams); const [data, members, currencies, settings] = await Promise.all([getExpenses(params), getTeamMembers(), getExpenseCurrencies(), getInvoiceSettings()]); return <ExpensesScreen data={data} members={members} currencies={currencies} params={params} defaultCurrency={settings.currency} />; }
