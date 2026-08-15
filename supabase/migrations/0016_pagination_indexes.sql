-- Cover the owner/date filters and deterministic sort orders used by the
-- expense, split-expense, and invoice-report paginated lists.
create index if not exists expenses_user_date_id_idx
  on public.expenses (user_id, expense_date desc, id);

create index if not exists split_expenses_user_date_id_idx
  on public.split_expenses (user_id, expense_date desc, id);

create index if not exists invoices_user_issue_number_id_idx
  on public.invoices (user_id, issue_date desc, invoice_number desc, id);

create index if not exists split_allocations_member_expense_idx
  on public.split_expense_allocations (team_member_id, split_expense_id);
