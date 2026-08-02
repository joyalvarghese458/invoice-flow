-- Read-only Phase 9 production verification. Run as a database administrator.
-- Every query should return the documented objects; this script changes nothing.

select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in ('profiles', 'business_profiles', 'invoice_settings', 'customers', 'invoices', 'invoice_items')
order by table_name;

select schemaname, tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles', 'business_profiles', 'invoice_settings', 'customers', 'invoices', 'invoice_items')
order by tablename;

select id, name, public
from storage.buckets
where id = 'company-assets';

select routine_name
from information_schema.routines
where routine_schema = 'public'
  and routine_name in (
    'reserve_invoice_number',
    'create_invoice_transaction',
    'update_invoice_transaction',
    'transition_invoice_status',
    'duplicate_invoice_transaction',
    'get_dashboard_report',
    'get_invoice_report'
  )
order by routine_name;

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and grantee = 'authenticated'
  and table_name in ('profiles', 'business_profiles', 'invoice_settings', 'customers', 'invoices', 'invoice_items')
order by table_name, privilege_type;
