begin;

alter table public.split_expenses
  add column if not exists expense_id uuid;

-- Backfill any split records created with the first version of migration 0009.
-- Matching uses the immutable expense details copied into the split record.
update public.split_expenses as split
set expense_id = (
  select expense.id
  from public.expenses as expense
  where expense.user_id = split.user_id
    and expense.description = split.description
    and expense.currency = split.currency
    and expense.amount_minor = split.amount_minor
    and expense.expense_date = split.expense_date
    and not exists (
      select 1
      from public.split_expenses as existing
      where existing.expense_id = expense.id
    )
  order by expense.created_at, expense.id
  limit 1
)
where split.expense_id is null;

do $$
begin
  if exists (select 1 from public.split_expenses where expense_id is null) then
    raise exception 'Some existing split expenses could not be matched to an expense. Link or remove those records before retrying migration 0010.';
  end if;
end
$$;

alter table public.split_expenses
  alter column expense_id set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.split_expenses'::regclass
      and contype = 'u'
      and conname = 'split_expenses_expense_id_key'
  ) then
    alter table public.split_expenses
      add constraint split_expenses_expense_id_key unique (expense_id);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.split_expenses'::regclass
      and contype = 'f'
      and conname = 'split_expenses_expense_id_fkey'
  ) then
    alter table public.split_expenses
      add constraint split_expenses_expense_id_fkey
      foreign key (expense_id) references public.expenses(id) on delete cascade;
  end if;
end
$$;

drop policy if exists "split_expenses_insert_own" on public.split_expenses;
create policy "split_expenses_insert_own"
on public.split_expenses for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.expenses
    where expenses.id = expense_id
      and expenses.user_id = (select auth.uid())
  )
);

commit;
