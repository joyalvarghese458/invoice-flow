import "server-only";
import { getAuthenticatedContext } from "@/features/settings/queries";
import type { Expense, ExpenseParams, SplitExpense, TeamMember } from "./types";
import { measureServerOperation } from "@/lib/server-logger";

const mapExpense = (row: Record<string, unknown>): Expense => ({ id: row.id as string, teamMemberId: row.team_member_id as string, teamMemberName: ((row.team_members as { name?: string } | null)?.name ?? "Unknown"), description: row.description as string, currency: row.currency as string, amountMinor: String(row.amount_minor), expenseDate: row.expense_date as string, createdAt: row.created_at as string, updatedAt: row.updated_at as string, confirmed: typeof row.confirmed === "boolean" ? row.confirmed : null });
type ExpenseTotalRow = { currency: string; total_minor: string | number; expense_count: string | number };
export async function getTeamMembers(): Promise<TeamMember[]> { const { supabase, user } = await getAuthenticatedContext(); const { data, error } = await supabase.from("team_members").select("id,name,created_at").eq("user_id", user.id).order("name").order("id"); if (error) throw new Error(`Unable to load team members. ${error.message}`); return (data ?? []).map((row) => ({ id: row.id, name: row.name, createdAt: row.created_at })); }
export async function getExpenseCurrencies(): Promise<string[]> { const { supabase } = await getAuthenticatedContext(); const { data, error } = await supabase.rpc("get_expense_currencies"); if (error) throw new Error(`Unable to load expense currencies. ${error.message}`); return ((data ?? []) as Array<{ currency: string }>).map((row) => row.currency); }
export async function getDashboardExpenseSummary(from: string, to: string): Promise<{ count: number; totals: Array<{ currency: string; minor: string }> }> { const { supabase } = await getAuthenticatedContext(); const { data, error } = await supabase.rpc("get_expense_totals", { p_from: from, p_to: to }); if (error) throw new Error(`Unable to load dashboard expenses. ${error.message}`); const rows = (data ?? []) as ExpenseTotalRow[]; return { count: rows.reduce((sum, row) => sum + Number(row.expense_count), 0), totals: rows.map((row) => ({ currency: row.currency, minor: String(row.total_minor) })) }; }
export async function getExpenses(params: ExpenseParams) {
  const { supabase, user } = await getAuthenticatedContext();
  let query = supabase.from("expenses").select("id,team_member_id,description,currency,amount_minor,expense_date,created_at,updated_at,confirmed,team_members!inner(name)", { count: "exact" }).eq("user_id", user.id).gte("expense_date", params.from).lte("expense_date", params.to);
  if (params.q) { const safe = params.q.replace(/[,%()]/g, " ").trim(); if (safe) query = query.ilike("description", `%${safe}%`); }
  if (params.currency) query = query.eq("currency", params.currency); if (params.teamMember) query = query.eq("team_member_id", params.teamMember);
  const safeQuery = params.q.replace(/[,%()]/g, " ").trim() || null;
  const from = (params.page - 1) * params.pageSize;
  const [listResult, totalsResult] = await measureServerOperation("expenses:list-and-totals", () => Promise.all([
    query.order("expense_date", { ascending: false }).order("id", { ascending: true }).range(from, from + params.pageSize - 1),
    supabase.rpc("get_expense_totals", { p_from: params.from, p_to: params.to, p_query: safeQuery, p_currency: params.currency, p_team_member_id: params.teamMember }),
  ]));
  if (listResult.error) throw new Error(`Unable to load expenses. ${listResult.error.message}`);
  if (totalsResult.error) throw new Error(`Unable to load expense totals. ${totalsResult.error.message}`);
  const count = listResult.count ?? 0;
  return { expenses: (listResult.data ?? []).map((row) => mapExpense(row as unknown as Record<string, unknown>)), count, pageCount: Math.max(1, Math.ceil(count / params.pageSize)), totals: ((totalsResult.data ?? []) as ExpenseTotalRow[]).map((row) => ({ currency: row.currency, minor: String(row.total_minor) })) };
}
export async function getSplitExpenses(params: ExpenseParams, expenseIds?: string[]) {
  const { supabase, user } = await getAuthenticatedContext();
  const baseSelect = "id,expense_id,description,currency,amount_minor,expense_date,expenses!inner(team_member_id,team_members(name))";
  const memberSelect = params.splitMember ? ",member_filter:split_expense_allocations!inner(team_member_id)" : "";
  const fromRow = expenseIds ? 0 : (params.splitPage - 1) * params.splitPageSize;
  let supportsPaidStatus = true;
  let paidQuery = supabase.from("split_expenses").select(`${baseSelect},split_expense_allocations(team_member_id,amount_minor,paid_amount_minor,team_members(name))${memberSelect}`, { count: "exact" }).eq("user_id", user.id).gte("expense_date", params.from).lte("expense_date", params.to);
  if (expenseIds) paidQuery = paidQuery.in("expense_id", expenseIds.length ? expenseIds : ["00000000-0000-0000-0000-000000000000"]);
  if (params.splitMember) paidQuery = paidQuery.eq("member_filter.team_member_id", params.splitMember);
  const paidResult = await paidQuery.order("expense_date", { ascending: false }).order("id", { ascending: true }).range(fromRow, fromRow + (expenseIds ? params.pageSize : params.splitPageSize) - 1);
  let data = paidResult.data as unknown as Array<Record<string, unknown>> | null; let error = paidResult.error;
  let count = paidResult.count ?? 0;
  if (error?.message.includes("paid")) { supportsPaidStatus = false; let legacyQuery = supabase.from("split_expenses").select(`${baseSelect},split_expense_allocations(team_member_id,amount_minor,team_members(name))${memberSelect}`, { count: "exact" }).eq("user_id", user.id).gte("expense_date", params.from).lte("expense_date", params.to); if (expenseIds) legacyQuery = legacyQuery.in("expense_id", expenseIds.length ? expenseIds : ["00000000-0000-0000-0000-000000000000"]); if (params.splitMember) legacyQuery = legacyQuery.eq("member_filter.team_member_id", params.splitMember); const legacyResult = await legacyQuery.order("expense_date", { ascending: false }).order("id", { ascending: true }).range(fromRow, fromRow + (expenseIds ? params.pageSize : params.splitPageSize) - 1); data = legacyResult.data as unknown as Array<Record<string, unknown>> | null; error = legacyResult.error; count = legacyResult.count ?? 0; }
  if (error) throw new Error(`Unable to load split expenses. ${error.message}`);
  const expenses: SplitExpense[] = (data ?? []).map((item) => { const source = item.expenses as unknown as { team_member_id: string; team_members: { name?: string } | null }; return { id: item.id as string, expenseId: item.expense_id as string, paidByMemberId: source.team_member_id, paidByMemberName: source.team_members?.name ?? "Unknown", description: item.description as string, currency: item.currency as string, amountMinor: String(item.amount_minor), expenseDate: item.expense_date as string, allocations: ((item.split_expense_allocations ?? []) as unknown as Array<{ team_member_id: string; amount_minor: string; paid_amount_minor?: string; team_members: { name?: string } | null }>).map((part) => ({ teamMemberId: part.team_member_id, teamMemberName: part.team_members?.name ?? "Unknown", amountMinor: String(part.amount_minor), paidAmountMinor: supportsPaidStatus ? String(part.paid_amount_minor ?? 0) : null })) }; });
  return { expenses, count, pageCount: Math.max(1, Math.ceil(count / params.splitPageSize)) };
}
export async function getSplittableExpenses(): Promise<Expense[]> { const { supabase } = await getAuthenticatedContext(); const { data, error } = await supabase.rpc("get_splittable_expenses"); if (error) throw new Error(`Unable to load expenses available for splitting. ${error.message}`); return ((data ?? []) as Array<Record<string, unknown> & { team_member_name: string }>).map((item) => mapExpense({ ...item, team_members: { name: item.team_member_name } })); }
