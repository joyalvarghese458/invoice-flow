begin;

create function public.create_invoice_with_items(payload jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid := gen_random_uuid(); number text; item jsonb; sub bigint; disc bigint; taxable bigint; tax bigint; total bigint; sum_sub bigint := 0; sum_disc bigint := 0; sum_tax bigint := 0; sum_total bigint := 0;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.customers where id=(payload->>'customer_id')::uuid and user_id=uid and not is_archived) then raise exception 'Active customer not found'; end if;
  select invoice_number into number from public.reserve_invoice_number();
  insert into public.invoices(id,user_id,customer_id,invoice_number,status,issue_date,due_date,currency,subtotal_minor,discount_total_minor,tax_total_minor,grand_total_minor,notes,terms,customer_snapshot,business_snapshot,template_snapshot)
  values(new_id,uid,(payload->>'customer_id')::uuid,number,'draft',(payload->>'issue_date')::date,(payload->>'due_date')::date,payload->>'currency',0,0,0,0,payload->>'notes',payload->>'terms',payload->'customer_snapshot',payload->'business_snapshot',payload->'template_snapshot');
  for item in select value from jsonb_array_elements(payload->'items') loop
    sub := round((item->>'quantity')::numeric * (item->>'unit_price_minor')::bigint);
    disc := case when item->>'discount_type'='fixed' then least((item->>'discount_value')::bigint,sub) else round(sub * (item->>'discount_value')::numeric / 100) end;
    taxable := greatest(sub-disc,0); tax := round(taxable * (item->>'tax_rate')::numeric / 100); total := taxable+tax;
    insert into public.invoice_items(invoice_id,user_id,position,description,quantity,unit_price_minor,tax_rate,discount_type,discount_value,subtotal_minor,discount_total_minor,tax_total_minor,line_total_minor)
    values(new_id,uid,(item->>'position')::int,item->>'description',(item->>'quantity')::numeric,(item->>'unit_price_minor')::bigint,(item->>'tax_rate')::numeric,(item->>'discount_type')::public.discount_type,(item->>'discount_value')::numeric,sub,disc,tax,total);
    sum_sub:=sum_sub+sub; sum_disc:=sum_disc+disc; sum_tax:=sum_tax+tax; sum_total:=sum_total+total;
  end loop;
  if jsonb_array_length(payload->'items') < 1 then raise exception 'At least one item is required'; end if;
  update public.invoices set subtotal_minor=sum_sub,discount_total_minor=sum_disc,tax_total_minor=sum_tax,grand_total_minor=sum_total where id=new_id;
  return new_id;
end $$;

create function public.update_draft_invoice_with_items(invoice_uuid uuid, payload jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid(); item jsonb; sub bigint; disc bigint; taxable bigint; tax bigint; total bigint; sum_sub bigint := 0; sum_disc bigint := 0; sum_tax bigint := 0; sum_total bigint := 0;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.invoices where id=invoice_uuid and user_id=uid and status='draft') then raise exception 'Editable invoice not found'; end if;
  if not exists (select 1 from public.customers where id=(payload->>'customer_id')::uuid and user_id=uid and not is_archived) then raise exception 'Active customer not found'; end if;
  update public.invoices set customer_id=(payload->>'customer_id')::uuid,issue_date=(payload->>'issue_date')::date,due_date=(payload->>'due_date')::date,currency=payload->>'currency',subtotal_minor=0,discount_total_minor=0,tax_total_minor=0,grand_total_minor=0,notes=payload->>'notes',terms=payload->>'terms',customer_snapshot=payload->'customer_snapshot',business_snapshot=payload->'business_snapshot',template_snapshot=payload->'template_snapshot' where id=invoice_uuid and user_id=uid;
  delete from public.invoice_items where invoice_id=invoice_uuid and user_id=uid;
  for item in select value from jsonb_array_elements(payload->'items') loop
    sub := round((item->>'quantity')::numeric * (item->>'unit_price_minor')::bigint);
    disc := case when item->>'discount_type'='fixed' then least((item->>'discount_value')::bigint,sub) else round(sub * (item->>'discount_value')::numeric / 100) end;
    taxable := greatest(sub-disc,0); tax := round(taxable * (item->>'tax_rate')::numeric / 100); total := taxable+tax;
    insert into public.invoice_items(invoice_id,user_id,position,description,quantity,unit_price_minor,tax_rate,discount_type,discount_value,subtotal_minor,discount_total_minor,tax_total_minor,line_total_minor)
    values(invoice_uuid,uid,(item->>'position')::int,item->>'description',(item->>'quantity')::numeric,(item->>'unit_price_minor')::bigint,(item->>'tax_rate')::numeric,(item->>'discount_type')::public.discount_type,(item->>'discount_value')::numeric,sub,disc,tax,total);
    sum_sub:=sum_sub+sub; sum_disc:=sum_disc+disc; sum_tax:=sum_tax+tax; sum_total:=sum_total+total;
  end loop;
  if jsonb_array_length(payload->'items') < 1 then raise exception 'At least one item is required'; end if;
  update public.invoices set subtotal_minor=sum_sub,discount_total_minor=sum_disc,tax_total_minor=sum_tax,grand_total_minor=sum_total where id=invoice_uuid and user_id=uid;
  return invoice_uuid;
end $$;

revoke all on function public.create_invoice_with_items(jsonb) from public, anon;
revoke all on function public.update_draft_invoice_with_items(uuid,jsonb) from public, anon;
grant execute on function public.create_invoice_with_items(jsonb) to authenticated;
grant execute on function public.update_draft_invoice_with_items(uuid,jsonb) to authenticated;
commit;
