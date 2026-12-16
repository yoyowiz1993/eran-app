-- Phone (Web Push) notifications (16.12.2026).
-- The database decides who to notify and hands the send to /api/push on Vercel via pg_net.
-- The VAPID keys live only in push_cfg (no policies, so no app user can read the private key).
create extension if not exists pg_net with schema extensions;

create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;

create table if not exists public.push_cfg (
  id int primary key default 1 check (id = 1),
  public_key text not null,
  private_key text not null
);
alter table public.push_cfg enable row level security;

create table if not exists public.push_throttle (
  key text primary key,
  at timestamptz not null default now()
);
alter table public.push_throttle enable row level security;

revoke all on public.push_subs, public.push_cfg, public.push_throttle from anon, authenticated;

create or replace function public.push_public_key() returns text
language sql stable security definer set search_path = public as $$
  select public_key from public.push_cfg where id = 1;
$$;

create or replace function public.save_push_sub(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_endpoint !~ '^https://' or length(p_endpoint) > 1000 then raise exception 'bad endpoint'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth) values (p_endpoint, auth.uid(), p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
end $$;

create or replace function public.drop_push_sub(p_endpoint text) returns void
language sql security definer set search_path = public as $$
  delete from public.push_subs where endpoint = p_endpoint and user_id = auth.uid();
$$;

revoke all on function public.push_public_key(), public.save_push_sub(text,text,text), public.drop_push_sub(text) from public;
grant execute on function public.push_public_key(), public.save_push_sub(text,text,text), public.drop_push_sub(text) to authenticated;

-- send to a set of users (called only from the triggers below)
create or replace function public.push_send(p_users uuid[], p_title text, p_body text, p_url text, p_tag text default null) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare k public.push_cfg; s jsonb;
begin
  select * into k from public.push_cfg where id = 1;
  if not found or p_users is null then return; end if;
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)), '[]'::jsonb)
    into s from public.push_subs where user_id = any(p_users);
  if jsonb_array_length(s) = 0 then return; end if;
  perform net.http_post(
    url := 'https://eran-app-nine.vercel.app/api/push',
    body := jsonb_build_object('vapid', jsonb_build_object('publicKey', k.public_key, 'privateKey', k.private_key),
                               'subs', s,
                               'payload', jsonb_build_object('title', p_title, 'body', p_body, 'url', p_url, 'tag', p_tag)),
    headers := '{"Content-Type":"application/json"}'::jsonb);
exception when others then
  raise warning 'push_send failed: %', sqlerrm;  -- never block the original write
end $$;
revoke all on function public.push_send(uuid[], text, text, text, text) from public, anon, authenticated;

create or replace function public.trainer_ids() returns uuid[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id), '{}') from public.profiles where role = 'trainer';
$$;
revoke all on function public.trainer_ids() from public, anon, authenticated;

-- chat messages -> the other side
create or replace function public.trg_push_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare nm text; txt text;
begin
  txt := case when new.audio_path is not null then '🎤 הודעה קולית' else left(new.body, 140) end;
  if new.sender = new.client_id then
    select name into nm from public.clients where id = new.client_id;
    perform public.push_send(public.trainer_ids(), coalesce(nullif(nm, ''), 'מתאמן') || ' · הודעה חדשה', txt, '/?go=chat&c=' || new.client_id, 'chat-' || new.client_id);
  else
    perform public.push_send(array[new.client_id], 'הודעה חדשה מערן', txt, '/?go=chat', 'chat');
  end if;
  return new;
end $$;
drop trigger if exists push_message on public.messages;
create trigger push_message after insert on public.messages for each row execute function public.trg_push_message();

-- reports Eran already gets in his feed (joins, meals, workouts, weigh-ins) -> Eran's phone
create or replace function public.trg_push_feed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.push_send(public.trainer_ids(), 'מתחזקים · עדכון חדש', left(new.text, 160), '/?go=feed', null);
  return new;
end $$;
drop trigger if exists push_feed on public.notifications;
create trigger push_feed after insert on public.notifications for each row execute function public.trg_push_feed();

-- plan approved / updated -> the client (updates at most once per 15 minutes while Eran edits)
create or replace function public.trg_push_plan() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text := 'plan-' || new.id;
begin
  if new.approved_at is not null and new.approved_at is distinct from old.approved_at then
    perform public.push_send(array[new.id], 'התוכנית שלך מוכנה! 💪', 'ערן אישר את תוכנית האימונים והתפריט שלך. יאללה מתחילים', '/?go=home', 'plan');
    insert into public.push_throttle (key, at) values (k, now()) on conflict (key) do update set at = now();
  elsif new.approved_at is not null and (new.plans is distinct from old.plans or new.nutrition is distinct from old.nutrition) then
    if not exists (select 1 from public.push_throttle where key = k and at > now() - interval '15 minutes') then
      perform public.push_send(array[new.id], 'ערן עדכן את התוכנית שלך', 'כנסו לראות מה השתנה באימונים או בתפריט', '/?go=home', 'plan');
      insert into public.push_throttle (key, at) values (k, now()) on conflict (key) do update set at = now();
    end if;
  end if;
  return new;
end $$;
drop trigger if exists push_plan on public.clients;
create trigger push_plan after update on public.clients for each row execute function public.trg_push_plan();

select (select count(*) from public.push_subs) as subs, (select count(*) from public.push_cfg) as keys_ready;
