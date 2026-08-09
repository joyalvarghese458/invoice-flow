alter table public.split_expense_allocations
  add column paid boolean not null default false;

create policy "split_allocations_update_own"
on public.split_expense_allocations for update to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.split_expenses
    where split_expenses.id = split_expense_id
      and split_expenses.user_id = (select auth.uid())
  )
);
