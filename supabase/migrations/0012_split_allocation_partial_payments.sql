alter table public.split_expense_allocations
  add column paid_amount_minor bigint not null default 0;

update public.split_expense_allocations
set paid_amount_minor = amount_minor
where paid;

alter table public.split_expense_allocations
  add constraint split_allocations_paid_amount_valid
  check (paid_amount_minor >= 0 and paid_amount_minor <= amount_minor);

