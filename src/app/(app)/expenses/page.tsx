import type { Metadata } from "next";
import { Suspense } from "react";
import { CenteredLoader } from "@/components/shared/centered-loader";
import { getInvoiceSettings } from "@/features/settings/queries";
import { ExpensesScreen } from "@/features/expenses/components/expenses-screen";
import { ExpenseTotals } from "@/features/expenses/components/expense-totals";
import { normalizeExpenseParams } from "@/features/expenses/params";
import { getExpenseCurrencies, getExpenses, getSplittableExpenses, getSplitExpenses, getTeamMembers } from "@/features/expenses/queries";

export const metadata: Metadata = { title: "Expenses" };
export default function ExpensesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { return <Suspense fallback={<CenteredLoader label="Loading expense sections…" />}><ExpensesContent searchParams={searchParams} /></Suspense>; }

async function ExpensesContent({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) { const params = normalizeExpenseParams(await searchParams); const dataPromise = getExpenses(params); const splitPromise = getSplitExpenses(params.from, params.to); const splittablePromise = getSplittableExpenses(); const membersPromise = getTeamMembers(); const currenciesPromise = getExpenseCurrencies(); const settingsPromise = getInvoiceSettings(); const [data, splitExpenses, splittableExpenses, members, currencies, settings] = await Promise.all([dataPromise, splitPromise, splittablePromise, membersPromise, currenciesPromise, settingsPromise]); return <ExpensesScreen data={data} splitExpenses={splitExpenses} splittableExpenses={splittableExpenses} members={members} currencies={currencies} params={params} defaultCurrency={settings.currency} totals={<ExpenseTotals totals={data.totals} />} />; }
