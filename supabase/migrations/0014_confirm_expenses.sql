alter table public.expenses
  add column confirmed boolean not null default false;

