BEGIN;

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.business_profiles,
  public.invoice_settings,
  public.customers,
  public.invoices,
  public.invoice_items
TO authenticated;

COMMIT;
