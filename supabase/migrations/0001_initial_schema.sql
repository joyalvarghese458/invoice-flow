begin;

create extension if not exists pgcrypto with schema extensions;

create type public.invoice_status as enum ('draft', 'sent', 'paid', 'overdue', 'cancelled');
create type public.discount_type as enum ('percentage', 'fixed');
create type public.template_style as enum ('modern', 'classic', 'minimal');
create type public.logo_position as enum ('left', 'center', 'right');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.business_profiles (
  id uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null default '', logo_path text, address_line_1 text, address_line_2 text, city text, state text, postal_code text, country text,
  phone text, email text, website text, tax_registration_number text, bank_details text,
  default_currency text not null default 'USD' check (default_currency ~ '^[A-Z]{3}$'),
  default_tax_rate numeric(7,4) not null default 0 check (default_tax_rate between 0 and 100),
  signature_path text, default_notes text, default_terms text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.invoice_settings (
  id uuid primary key default gen_random_uuid(), user_id uuid not null unique references public.profiles(id) on delete cascade,
  template_style public.template_style not null default 'modern', primary_color text not null default '#4056C8' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  logo_position public.logo_position not null default 'left', invoice_prefix text not null default 'INV-',
  next_invoice_number bigint not null default 1 check (next_invoice_number > 0), date_format text not null default 'dd MMM yyyy' check (date_format in ('dd MMM yyyy','MM/dd/yyyy','yyyy-MM-dd')),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'), tax_label text not null default 'Tax', show_signature boolean not null default true, show_bank_details boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (length(trim(name)) > 0), company_name text, email text, phone text, address_line_1 text, address_line_2 text, city text, state text, postal_code text, country text,
  tax_registration_number text, notes text, is_archived boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (id, user_id)
);

create table public.invoices (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  customer_id uuid, invoice_number text not null check (length(trim(invoice_number)) > 0), status public.invoice_status not null default 'draft',
  issue_date date not null, due_date date not null check (due_date >= issue_date), currency text not null check (currency ~ '^[A-Z]{3}$'),
  subtotal_minor bigint not null default 0 check (subtotal_minor >= 0), tax_total_minor bigint not null default 0 check (tax_total_minor >= 0), discount_total_minor bigint not null default 0 check (discount_total_minor >= 0), grand_total_minor bigint not null default 0 check (grand_total_minor >= 0),
  notes text, terms text, sent_at timestamptz, paid_at timestamptz, cancelled_at timestamptz,
  customer_snapshot jsonb not null default '{}'::jsonb, business_snapshot jsonb not null default '{}'::jsonb, template_snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (user_id, invoice_number), unique (id, user_id), foreign key (customer_id, user_id) references public.customers(id, user_id) on delete restrict
);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(), invoice_id uuid not null, user_id uuid not null references public.profiles(id) on delete cascade,
  position integer not null check (position >= 0), description text not null check (length(trim(description)) > 0),
  quantity numeric(18,4) not null check (quantity > 0), unit_price_minor bigint not null check (unit_price_minor >= 0), tax_rate numeric(7,4) not null default 0 check (tax_rate between 0 and 100),
  discount_type public.discount_type not null default 'percentage', discount_value numeric(18,4) not null default 0 check (discount_value >= 0),
  subtotal_minor bigint not null check (subtotal_minor >= 0), discount_total_minor bigint not null check (discount_total_minor >= 0), tax_total_minor bigint not null check (tax_total_minor >= 0), line_total_minor bigint not null check (line_total_minor >= 0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (invoice_id, position), foreign key (invoice_id, user_id) references public.invoices(id, user_id) on delete cascade
);

create index customers_user_active_idx on public.customers(user_id, is_archived, name);
create index invoices_user_created_idx on public.invoices(user_id, created_at desc);
create index invoices_user_status_idx on public.invoices(user_id, status);
create index invoices_user_due_idx on public.invoices(user_id, due_date);
create index invoice_items_invoice_position_idx on public.invoice_items(invoice_id, position);

create function public.set_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end; $$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger business_profiles_updated_at before update on public.business_profiles for each row execute function public.set_updated_at();
create trigger invoice_settings_updated_at before update on public.invoice_settings for each row execute function public.set_updated_at();
create trigger customers_updated_at before update on public.customers for each row execute function public.set_updated_at();
create trigger invoices_updated_at before update on public.invoices for each row execute function public.set_updated_at();
create trigger invoice_items_updated_at before update on public.invoice_items for each row execute function public.set_updated_at();

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  insert into public.business_profiles (user_id, email) values (new.id, new.email);
  insert into public.invoice_settings (user_id) values (new.id);
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Provision identities that existed before this migration was applied.
insert into public.profiles (id, display_name)
select id, coalesce(raw_user_meta_data ->> 'full_name', '') from auth.users
on conflict (id) do nothing;
insert into public.business_profiles (user_id, email)
select id, email from auth.users on conflict (user_id) do nothing;
insert into public.invoice_settings (user_id)
select id from auth.users on conflict (user_id) do nothing;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

create function public.reserve_invoice_number() returns table(invoice_number text, sequence_number bigint)
language plpgsql security invoker set search_path = '' as $$
declare selected_prefix text; selected_number bigint;
begin
  update public.invoice_settings set next_invoice_number = next_invoice_number + 1
  where user_id = (select auth.uid())
  returning invoice_prefix, next_invoice_number - 1 into selected_prefix, selected_number;
  if not found then raise exception 'Invoice settings not found for authenticated user'; end if;
  return query select selected_prefix || selected_number::text, selected_number;
end; $$;
revoke all on function public.reserve_invoice_number() from public;
grant execute on function public.reserve_invoice_number() to authenticated;

commit;
