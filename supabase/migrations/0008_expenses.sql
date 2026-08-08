begin;

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  team_member_id uuid not null,
  description text not null check (length(trim(description)) > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  amount_minor bigint not null check (amount_minor > 0),
  expense_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (team_member_id, user_id) references public.team_members(id, user_id) on delete restrict
);

create index team_members_user_name_idx on public.team_members(user_id, name);
create index expenses_user_date_idx on public.expenses(user_id, expense_date desc, id);
create index expenses_user_member_idx on public.expenses(user_id, team_member_id);
create index expenses_user_currency_idx on public.expenses(user_id, currency);

create trigger expenses_updated_at before update on public.expenses for each row execute function public.set_updated_at();

alter table public.team_members enable row level security;
alter table public.expenses enable row level security;

create policy "team_members_select_own" on public.team_members for select to authenticated using (user_id = (select auth.uid()));
create policy "team_members_insert_own" on public.team_members for insert to authenticated with check (user_id = (select auth.uid()));
create policy "team_members_update_own" on public.team_members for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "team_members_delete_own" on public.team_members for delete to authenticated using (user_id = (select auth.uid()));

create policy "expenses_select_own" on public.expenses for select to authenticated using (user_id = (select auth.uid()));
create policy "expenses_insert_own" on public.expenses for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.team_members where team_members.id = team_member_id and team_members.user_id = (select auth.uid())));
create policy "expenses_update_own" on public.expenses for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()) and exists (select 1 from public.team_members where team_members.id = team_member_id and team_members.user_id = (select auth.uid())));
create policy "expenses_delete_own" on public.expenses for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on table public.team_members, public.expenses to authenticated;

commit;
