create or replace function public.get_expense_totals(
  p_from date,
  p_to date,
  p_query text default null,
  p_currency text default null,
  p_team_member_id uuid default null
)
returns table(currency text, total_minor numeric, expense_count bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select
    e.currency,
    sum(e.amount_minor)::numeric as total_minor,
    count(*)::bigint as expense_count
  from public.expenses e
  where e.user_id = (select auth.uid())
    and e.expense_date between p_from and p_to
    and (p_query is null or e.description ilike ('%' || p_query || '%'))
    and (p_currency is null or e.currency = p_currency)
    and (p_team_member_id is null or e.team_member_id = p_team_member_id)
  group by e.currency
  order by e.currency;
$$;

create or replace function public.get_expense_currencies()
returns table(currency text)
language sql
stable
security invoker
set search_path = public
as $$
  select distinct e.currency
  from public.expenses e
  where e.user_id = (select auth.uid())
  order by e.currency;
$$;

create or replace function public.get_splittable_expenses()
returns table(
  id uuid,
  team_member_id uuid,
  team_member_name text,
  description text,
  currency text,
  amount_minor bigint,
  expense_date date,
  created_at timestamptz,
  updated_at timestamptz,
  confirmed boolean
)
language sql
stable
security invoker
set search_path = public
as $$
  select e.id, e.team_member_id, tm.name, e.description, e.currency,
    e.amount_minor, e.expense_date, e.created_at, e.updated_at, e.confirmed
  from public.expenses e
  join public.team_members tm on tm.id = e.team_member_id
  where e.user_id = (select auth.uid())
    and not exists (
      select 1
      from public.split_expenses se
      where se.user_id = (select auth.uid())
        and se.expense_id = e.id
    )
  order by e.expense_date desc, e.id;
$$;

grant execute on function public.get_expense_totals(date, date, text, text, uuid) to authenticated;
grant execute on function public.get_expense_currencies() to authenticated;
grant execute on function public.get_splittable_expenses() to authenticated;
