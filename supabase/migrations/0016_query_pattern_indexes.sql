-- Indexes derived from the application's filtered report and expense query shapes.
create index if not exists invoices_user_customer_issue_idx
  on public.invoices (user_id, customer_id, issue_date);

create index if not exists expenses_user_member_date_idx
  on public.expenses (user_id, team_member_id, expense_date desc, id);

create index if not exists expenses_user_currency_date_idx
  on public.expenses (user_id, currency, expense_date desc, id);

create index if not exists split_allocations_user_member_expense_idx
  on public.split_expense_allocations (user_id, team_member_id, split_expense_id);
