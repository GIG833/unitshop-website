create table public.order_alert_queue (
  order_id bigint primary key references public.orders(id) on delete cascade,
  available_at timestamptz not null default now()
);
alter table public.order_alert_queue enable row level security;
revoke all on public.order_alert_queue from public, anon, authenticated;
grant select,insert,update,delete on public.order_alert_queue to service_role;
create function public.enqueue_order_alert() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.order_alert_queue(order_id) values (new.id);
  return new;
end $$;
revoke all on function public.enqueue_order_alert() from public, anon, authenticated;
create trigger enqueue_order_alert after insert on public.orders for each row execute function public.enqueue_order_alert();
create function public.claim_order_alert(p_id bigint default null)
returns table(order_id bigint,payment_method text,total_amount numeric)
language sql set search_path='' as $$
  with candidate as (
    select q.order_id from public.order_alert_queue q where q.available_at <= now()
    and (p_id is null or q.order_id=p_id) order by q.order_id limit 1 for update skip locked
  ), claimed as (
    update public.order_alert_queue q set available_at=now()+interval '5 minutes'
    from candidate c where q.order_id=c.order_id returning q.order_id
  ) select o.id,o.payment_method::text,o.total_amount from claimed c join public.orders o on o.id=c.order_id;
$$;
revoke all on function public.claim_order_alert(bigint) from public, anon, authenticated;
grant execute on function public.claim_order_alert(bigint) to service_role;
