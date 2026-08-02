begin;

-- Reporting is kept in PostgreSQL so summary views do not transfer every invoice
-- to the application. The function is security-invoker and additionally scopes
-- every relation to auth.uid(); existing RLS remains the final enforcement layer.
create or replace function public.invoice_dashboard_report(date_from date, date_to date)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with filtered as (
    select i.id, i.customer_id, i.invoice_number, i.status, i.issue_date,
      i.due_date, i.currency, i.grand_total_minor, i.customer_snapshot,
      i.created_at, i.updated_at,
      (i.status = 'sent' and i.due_date < current_date) as is_overdue
    from public.invoices i
    where i.user_id = (select auth.uid())
      and i.issue_date between date_from and date_to
  ), status_counts as (
    select jsonb_build_object(
      'draft', count(*) filter (where status = 'draft'),
      'sent', count(*) filter (where status = 'sent' and not is_overdue),
      'paid', count(*) filter (where status = 'paid'),
      'overdue', count(*) filter (where is_overdue),
      'cancelled', count(*) filter (where status = 'cancelled')
    ) value from filtered
  ), currency_totals as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'currency', currency,
      'totalInvoicedMinor', total_invoiced::text,
      'paidMinor', paid::text,
      'outstandingMinor', outstanding::text,
      'overdueMinor', overdue::text,
      'invoiceCount', invoice_count
    ) order by currency), '[]'::jsonb) value
    from (
      select currency,
        coalesce(sum(grand_total_minor) filter (where status in ('sent','paid')), 0) total_invoiced,
        coalesce(sum(grand_total_minor) filter (where status = 'paid'), 0) paid,
        coalesce(sum(grand_total_minor) filter (where status = 'sent'), 0) outstanding,
        coalesce(sum(grand_total_minor) filter (where is_overdue), 0) overdue,
        count(*) filter (where status in ('sent','paid')) invoice_count
      from filtered group by currency
    ) totals
  ), months as (
    select month_start::date month_start
    from generate_series(date_trunc('month', date_from::timestamp), date_trunc('month', date_to::timestamp), interval '1 month') month_start
  ), currencies as (
    select distinct currency from filtered where status in ('sent','paid')
  ), monthly_currency_totals as (
    select m.month_start, c.currency,
      coalesce(sum(f.grand_total_minor) filter (where f.status in ('sent','paid')), 0) total_invoiced,
      coalesce(sum(f.grand_total_minor) filter (where f.status = 'paid'), 0) paid,
      coalesce(sum(f.grand_total_minor) filter (where f.status = 'sent'), 0) outstanding
    from months m cross join currencies c
    left join filtered f on date_trunc('month', f.issue_date) = m.month_start and f.currency = c.currency
    group by m.month_start, c.currency
  ), monthly_totals as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'month', to_char(month_start, 'YYYY-MM'), 'currency', currency,
      'totalInvoicedMinor', total_invoiced::text,
      'paidMinor', paid::text,
      'outstandingMinor', outstanding::text
    ) order by month_start, currency), '[]'::jsonb) value
    from monthly_currency_totals
  ), recent as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id, 'invoiceNumber', r.invoice_number,
      'customerName', coalesce(nullif(r.customer_snapshot->>'companyName',''), r.customer_snapshot->>'name', 'Unknown customer'),
      'issueDate', r.issue_date, 'dueDate', r.due_date,
      'status', case when r.is_overdue then 'overdue' else r.status::text end,
      'currency', r.currency, 'grandTotalMinor', r.grand_total_minor::text
    ) order by r.updated_at desc, r.id), '[]'::jsonb) value
    from (select * from filtered order by updated_at desc, id limit 8) r
  ), customer_currency as (
    select customer_id,
      coalesce(nullif((array_agg(customer_snapshot order by updated_at desc))[1]->>'name',''), 'Unknown customer') customer_name,
      nullif((array_agg(customer_snapshot order by updated_at desc))[1]->>'companyName','') company_name,
      currency,
      count(*) filter (where status <> 'cancelled') invoice_count,
      coalesce(sum(grand_total_minor) filter (where status in ('sent','paid')),0) invoiced,
      coalesce(sum(grand_total_minor) filter (where status = 'paid'),0) paid
    from filtered where status <> 'cancelled'
    group by customer_id, currency
  ), top_ids as (
    select customer_id, sum(invoice_count) invoice_count
    from customer_currency group by customer_id
    order by invoice_count desc, customer_id nulls last limit 5
  ), top_customer_details as (
    select cc.customer_id, min(cc.customer_name) customer_name,
      min(cc.company_name) company_name, max(ids.invoice_count) total_count
    from customer_currency cc join top_ids ids on ids.customer_id is not distinct from cc.customer_id
    group by cc.customer_id
  ), top_customer_amounts as (
    select cc.customer_id,
      jsonb_agg(jsonb_build_object('currency', cc.currency,
        'invoicedMinor', cc.invoiced::text, 'paidMinor', cc.paid::text) order by cc.currency) amounts
    from customer_currency cc join top_ids ids on ids.customer_id is not distinct from cc.customer_id
    group by cc.customer_id
  ), top_customers as (
    select coalesce(jsonb_agg(jsonb_build_object(
      'customerId', d.customer_id, 'customerName', d.customer_name,
      'companyName', d.company_name, 'invoiceCount', d.total_count,
      'amounts', a.amounts
    ) order by d.total_count desc, d.customer_name), '[]'::jsonb) value
    from top_customer_details d
    join top_customer_amounts a on a.customer_id is not distinct from d.customer_id
  ), customer_counts as (
    select jsonb_build_object(
      'total', count(*),
      'active', count(*) filter (where not is_archived)
    ) value from public.customers where user_id = (select auth.uid())
  )
  select jsonb_build_object(
    'statusCounts', (select value from status_counts),
    'currencyTotals', (select value from currency_totals),
    'monthlyTotals', (select value from monthly_totals),
    'recentInvoices', (select value from recent),
    'topCustomers', (select value from top_customers),
    'customerCounts', (select value from customer_counts)
  );
$$;

revoke all on function public.invoice_dashboard_report(date,date) from public, anon;
grant execute on function public.invoice_dashboard_report(date,date) to authenticated;

create or replace function public.invoice_report_totals(
  date_from date, date_to date, status_filter text default null,
  customer_filter uuid default null, currency_filter text default null
) returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'currency', currency, 'subtotalMinor', subtotal::text,
    'discountMinor', discount::text, 'taxMinor', tax::text,
    'grandTotalMinor', grand_total::text, 'invoiceCount', invoice_count
  ) order by currency), '[]'::jsonb)
  from (
    select i.currency,
      coalesce(sum(i.subtotal_minor) filter (where i.status in ('sent','paid')), 0) subtotal,
      coalesce(sum(i.discount_total_minor) filter (where i.status in ('sent','paid')), 0) discount,
      coalesce(sum(i.tax_total_minor) filter (where i.status in ('sent','paid')), 0) tax,
      coalesce(sum(i.grand_total_minor) filter (where i.status in ('sent','paid')), 0) grand_total,
      count(*) invoice_count
    from public.invoices i
    where i.user_id = (select auth.uid())
      and i.issue_date between date_from and date_to
      and (customer_filter is null or i.customer_id = customer_filter)
      and (currency_filter is null or i.currency = currency_filter)
      and (status_filter is null
        or (status_filter = 'overdue' and i.status = 'sent' and i.due_date < current_date)
        or (status_filter = 'sent' and i.status = 'sent' and i.due_date >= current_date)
        or (status_filter not in ('overdue','sent') and i.status::text = status_filter))
    group by i.currency
  ) grouped;
$$;

revoke all on function public.invoice_report_totals(date,date,text,uuid,text) from public, anon;
grant execute on function public.invoice_report_totals(date,date,text,uuid,text) to authenticated;

create index if not exists invoices_user_issue_status_currency_idx
  on public.invoices(user_id, issue_date, status, currency);

commit;
