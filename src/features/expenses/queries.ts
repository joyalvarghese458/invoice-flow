import "server-only";
import { getAuthenticatedContext } from "@/features/settings/queries";
import type { Expense, ExpenseParams, TeamMember } from "./types";

export const EXPENSE_PAGE_SIZE = 10;
const mapExpense = (row: Record<string, unknown>): Expense => ({ id: row.id as string, teamMemberId: row.team_member_id as string, teamMemberName: ((row.team_members as { name?: string } | null)?.name ?? "Unknown"), description: row.description as string, currency: row.currency as string, amountMinor: String(row.amount_minor), expenseDate: row.expense_date as string, createdAt: row.created_at as string, updatedAt: row.updated_at as string });
export async function getTeamMembers(): Promise<TeamMember[]> { const { supabase, user } = await getAuthenticatedContext(); const { data, error } = await supabase.from("team_members").select("id,name,created_at").eq("user_id", user.id).order("name").order("id"); if (error) throw new Error(`Unable to load team members. ${error.message}`); return (data ?? []).map((row) => ({ id: row.id, name: row.name, createdAt: row.created_at })); }
export async function getExpenseCurrencies(): Promise<string[]> { const { supabase, user } = await getAuthenticatedContext(); const { data, error } = await supabase.from("expenses").select("currency").eq("user_id", user.id).order("currency"); if (error) throw new Error(`Unable to load expense currencies. ${error.message}`); return [...new Set((data ?? []).map((row) => row.currency))]; }
export async function getDashboardExpenseSummary(from: string, to: string) { const { supabase, user } = await getAuthenticatedContext(); const { data, error, count } = await supabase.from("expenses").select("currency,amount_minor", { count: "exact" }).eq("user_id", user.id).gte("expense_date", from).lte("expense_date", to); if (error) throw new Error(`Unable to load dashboard expenses. ${error.message}`); const totals = new Map<string, bigint>(); for (const row of data ?? []) totals.set(row.currency, (totals.get(row.currency) ?? 0n) + BigInt(row.amount_minor)); return { count: count ?? 0, totals: [...totals].sort(([a], [b]) => a.localeCompare(b)).map(([currency, minor]) => ({ currency, minor: minor.toString() })) }; }
export async function getExpenses(params: ExpenseParams) {
  const { supabase, user } = await getAuthenticatedContext();
  let query = supabase.from("expenses").select("id,team_member_id,description,currency,amount_minor,expense_date,created_at,updated_at,team_members!inner(name)", { count: "exact" }).eq("user_id", user.id).gte("expense_date", params.from).lte("expense_date", params.to);
  if (params.q) { const safe = params.q.replace(/[,%()]/g, " ").trim(); if (safe) query = query.ilike("description", `%${safe}%`); }
  if (params.currency) query = query.eq("currency", params.currency); if (params.teamMember) query = query.eq("team_member_id", params.teamMember);
  const from = (params.page - 1) * EXPENSE_PAGE_SIZE; const { data, error, count } = await query.order("expense_date", { ascending: false }).order("id").range(from, from + EXPENSE_PAGE_SIZE - 1);
  if (error) throw new Error(`Unable to load expenses. ${error.message}`);
  let totalsQuery = supabase.from("expenses").select("currency,amount_minor").eq("user_id", user.id).gte("expense_date", params.from).lte("expense_date", params.to);
  if (params.q) { const safe = params.q.replace(/[,%()]/g, " ").trim(); if (safe) totalsQuery = totalsQuery.ilike("description", `%${safe}%`); } if (params.currency) totalsQuery = totalsQuery.eq("currency", params.currency); if (params.teamMember) totalsQuery = totalsQuery.eq("team_member_id", params.teamMember);
  const totalsResult = await totalsQuery; if (totalsResult.error) throw new Error(`Unable to load expense totals. ${totalsResult.error.message}`);
  const grouped = new Map<string, bigint>(); for (const row of totalsResult.data ?? []) grouped.set(row.currency, (grouped.get(row.currency) ?? 0n) + BigInt(row.amount_minor));
  return { expenses: (data ?? []).map((row) => mapExpense(row as unknown as Record<string, unknown>)), count: count ?? 0, pageCount: Math.max(1, Math.ceil((count ?? 0) / EXPENSE_PAGE_SIZE)), totals: [...grouped].sort(([a], [b]) => a.localeCompare(b)).map(([currency, minor]) => ({ currency, minor: minor.toString() })) };
}
