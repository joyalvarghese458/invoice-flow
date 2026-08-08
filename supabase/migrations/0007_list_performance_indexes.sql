-- Match the owner-scoped filters and sort order used by the two busiest lists.
-- The id suffix also makes pagination ordering deterministic from the index.
create index if not exists invoices_user_updated_id_idx
  on public.invoices (user_id, updated_at desc, id);

create index if not exists invoices_user_status_updated_id_idx
  on public.invoices (user_id, status, updated_at desc, id);

create index if not exists customers_user_archived_updated_id_idx
  on public.customers (user_id, is_archived, updated_at desc, id);
