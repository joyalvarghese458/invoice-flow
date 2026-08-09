create or replace function public.apply_split_member_payment(
  p_team_member_id uuid,
  p_currency text,
  p_amount_minor bigint
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  remaining_payment bigint := p_amount_minor;
  total_owed bigint;
  allocation record;
  applied bigint;
begin
  if p_amount_minor <= 0 then
    raise exception 'Payment amount must be greater than zero.';
  end if;

  select coalesce(sum(a.amount_minor - a.paid_amount_minor), 0)
  into total_owed
  from public.split_expense_allocations a
  join public.split_expenses s on s.id = a.split_expense_id
  join public.expenses e on e.id = s.expense_id
  where a.user_id = (select auth.uid())
    and s.user_id = (select auth.uid())
    and a.team_member_id = p_team_member_id
    and a.team_member_id <> e.team_member_id
    and s.currency = p_currency
    and a.paid_amount_minor < a.amount_minor;

  if p_amount_minor > total_owed then
    raise exception 'Payment exceeds the outstanding balance.';
  end if;

  for allocation in
    select a.id, a.amount_minor, a.paid_amount_minor
    from public.split_expense_allocations a
    join public.split_expenses s on s.id = a.split_expense_id
    join public.expenses e on e.id = s.expense_id
    where a.user_id = (select auth.uid())
      and s.user_id = (select auth.uid())
      and a.team_member_id = p_team_member_id
      and a.team_member_id <> e.team_member_id
      and s.currency = p_currency
      and a.paid_amount_minor < a.amount_minor
    order by s.expense_date, s.created_at, a.id
    for update of a
  loop
    exit when remaining_payment = 0;
    applied := least(remaining_payment, allocation.amount_minor - allocation.paid_amount_minor);
    update public.split_expense_allocations
    set paid_amount_minor = paid_amount_minor + applied,
        paid = paid_amount_minor + applied = amount_minor
    where id = allocation.id;
    remaining_payment := remaining_payment - applied;
  end loop;
end;
$$;

grant execute on function public.apply_split_member_payment(uuid, text, bigint) to authenticated;

