begin;
alter table public.profiles enable row level security;
alter table public.business_profiles enable row level security;
alter table public.invoice_settings enable row level security;
alter table public.customers enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;

create policy "profiles_select_own" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "business_profiles_select_own" on public.business_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy "business_profiles_insert_own" on public.business_profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "business_profiles_update_own" on public.business_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "invoice_settings_select_own" on public.invoice_settings for select to authenticated using (user_id = (select auth.uid()));
create policy "invoice_settings_insert_own" on public.invoice_settings for insert to authenticated with check (user_id = (select auth.uid()));
create policy "invoice_settings_update_own" on public.invoice_settings for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "customers_select_own" on public.customers for select to authenticated using (user_id = (select auth.uid()));
create policy "customers_insert_own" on public.customers for insert to authenticated with check (user_id = (select auth.uid()));
create policy "customers_update_own" on public.customers for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "customers_delete_own" on public.customers for delete to authenticated using (user_id = (select auth.uid()));

create policy "invoices_select_own" on public.invoices for select to authenticated using (user_id = (select auth.uid()));
create policy "invoices_insert_own" on public.invoices for insert to authenticated with check (user_id = (select auth.uid()));
create policy "invoices_update_own" on public.invoices for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "invoices_delete_own" on public.invoices for delete to authenticated using (user_id = (select auth.uid()));

create policy "invoice_items_select_own" on public.invoice_items for select to authenticated using (user_id = (select auth.uid()));
create policy "invoice_items_insert_own" on public.invoice_items for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.invoices where invoices.id = invoice_id and invoices.user_id = (select auth.uid())));
create policy "invoice_items_update_own" on public.invoice_items for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and exists (select 1 from public.invoices where invoices.id = invoice_id and invoices.user_id = (select auth.uid())));
create policy "invoice_items_delete_own" on public.invoice_items for delete to authenticated using (user_id = (select auth.uid()));
commit;
