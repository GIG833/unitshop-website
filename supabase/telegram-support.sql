create table public.telegram_support_events (
  event_key text primary key,
  chat_id bigint not null,
  speaker text not null check (speaker in ('customer','bot','staff')),
  body text not null,
  display_name text,
  question_key text,
  outcome text check (outcome in ('answered','unanswered','handoff')),
  created_at timestamptz not null default now()
);
create index telegram_support_chat_time on public.telegram_support_events(chat_id,created_at desc);
create index telegram_support_event_time on public.telegram_support_events(created_at);
create table public.telegram_support_answers (
 question_key text primary key check (length(question_key) between 1 and 4000),
 answer text not null check (length(trim(answer)) between 1 and 4000)
);
alter table public.telegram_support_events enable row level security;
alter table public.telegram_support_answers enable row level security;
revoke all on public.telegram_support_events, public.telegram_support_answers from public, anon, authenticated;
grant select on public.telegram_support_events to authenticated;
grant select, insert, update on public.telegram_support_answers to authenticated;
grant all on public.telegram_support_events, public.telegram_support_answers to service_role;
create policy telegram_admin_read on public.telegram_support_events for select to authenticated using ((select public.is_admin()));
create policy telegram_admin_answers on public.telegram_support_answers for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create view public.telegram_support_threads with (security_invoker=true) as
select chat_id,max(display_name) as display_name,max(created_at) as last_seen from public.telegram_support_events group by chat_id;
create view public.telegram_support_unanswered with (security_invoker=true) as
select e.question_key, max(e.body) as question,count(*) as frequency from public.telegram_support_events e
where e.outcome='unanswered' and e.question_key is not null and not exists(select 1 from public.telegram_support_answers a where a.question_key=e.question_key)
group by e.question_key;
create view public.telegram_support_today with (security_invoker=true) as
select count(distinct chat_id) as customers,count(*) as questions,count(*) filter(where outcome='answered') as answered,
count(*) filter(where outcome='handoff') as handed_off,count(*) filter(where outcome='unanswered' or outcome is null) as unanswered
from public.telegram_support_events where speaker='customer' and created_at >= (date_trunc('day',now() at time zone 'Asia/Yangon') at time zone 'Asia/Yangon');
revoke all on public.telegram_support_threads,public.telegram_support_unanswered,public.telegram_support_today from public, anon, authenticated;
grant select on public.telegram_support_threads,public.telegram_support_unanswered,public.telegram_support_today to authenticated;
