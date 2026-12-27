-- One trial across all deployments. No chat text, usernames or Telegram IDs.
create table public.telegram_ai_trial (
  request_hash text primary key check(length(request_hash)=64),
  actor_hash text not null,
  created_at timestamptz not null default now(),
  result text not null default 'reserved',
  input_tokens int,
  output_tokens int
);
alter table public.telegram_ai_trial enable row level security;
revoke all on public.telegram_ai_trial from public, anon, authenticated;
grant select, insert, update on public.telegram_ai_trial to service_role;

create function public.reserve_telegram_trial(req text, actor text)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(79045623);
  if (select count(*) from public.telegram_ai_trial) >= 75
     or (select count(*) from public.telegram_ai_trial where actor_hash=actor
         and created_at > now() - interval '24 hours') >= 10
     or exists(select 1 from public.telegram_ai_trial where request_hash=req)
  then return false; end if;
  insert into public.telegram_ai_trial(request_hash,actor_hash) values(req,actor);
  return true;
end;
$$;
revoke all on function public.reserve_telegram_trial(text,text) from public, anon, authenticated;
grant execute on function public.reserve_telegram_trial(text,text) to service_role;
