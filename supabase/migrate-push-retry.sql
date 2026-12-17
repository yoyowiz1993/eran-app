-- Push retry (17.12.2026): occasional network errors between the database and /api/push
-- (e.g. "Error in the HTTP2 framing layer") dropped a notification. Every send is now logged
-- and a job running every minute resends failed ones, up to 4 tries.
create table if not exists public.push_log (
  id bigserial primary key,
  req bigint,
  users uuid[] not null,
  title text, body text, url text, tag text,
  tries int not null default 1,
  done boolean not null default false,
  created timestamptz not null default now()
);
create index if not exists push_log_open on public.push_log (done, created);
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;

-- one HTTP call; returns the pg_net request id (null when there is nobody to send to)
create or replace function public.push_post(p_users uuid[], p_title text, p_body text, p_url text, p_tag text) returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare k public.push_cfg; s jsonb;
begin
  select * into k from public.push_cfg where id = 1;
  if not found or p_users is null then return null; end if;
  select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)), '[]'::jsonb)
    into s from public.push_subs where user_id = any(p_users);
  if jsonb_array_length(s) = 0 then return null; end if;
  return net.http_post(
    url := 'https://eran-app-nine.vercel.app/api/push',
    body := jsonb_build_object('vapid', jsonb_build_object('publicKey', k.public_key, 'privateKey', k.private_key),
                               'subs', s,
                               'payload', jsonb_build_object('title', p_title, 'body', p_body, 'url', p_url, 'tag', p_tag)),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 10000);
end $$;
revoke all on function public.push_post(uuid[], text, text, text, text) from public, anon, authenticated;

create or replace function public.push_send(p_users uuid[], p_title text, p_body text, p_url text, p_tag text default null) returns void
language plpgsql security definer set search_path = public as $$
declare r bigint;
begin
  r := public.push_post(p_users, p_title, p_body, p_url, p_tag);
  if r is not null then
    insert into public.push_log (req, users, title, body, url, tag) values (r, p_users, p_title, p_body, p_url, p_tag);
  end if;
exception when others then
  raise warning 'push_send failed: %', sqlerrm;  -- never block the original write
end $$;
revoke all on function public.push_send(uuid[], text, text, text, text) from public, anon, authenticated;

create or replace function public.push_retry() returns int
language plpgsql security definer set search_path = public as $$
declare r record; st int; err text; got boolean; n int := 0; nr bigint;
begin
  for r in select * from public.push_log where not done and created > now() - interval '30 minutes' order by id loop
    select true, status_code, error_msg into got, st, err from net._http_response where id = r.req;
    if got and st between 200 and 299 then
      update public.push_log set done = true where id = r.id;
    elsif got or r.created < now() - interval '2 minutes' then
      if r.tries >= 4 then
        update public.push_log set done = true where id = r.id;
      else
        nr := public.push_post(r.users, r.title, r.body, r.url, r.tag);
        update public.push_log set req = nr, tries = tries + 1, done = (nr is null) where id = r.id;
        n := n + 1;
      end if;
    end if;
    got := false;
  end loop;
  update public.push_log set done = true where not done and created <= now() - interval '30 minutes';
  delete from public.push_log where created < now() - interval '3 days';
  return n;
end $$;
revoke all on function public.push_retry() from public, anon, authenticated;

do $$ begin perform cron.unschedule('eran-push-retry'); exception when others then null; end $$;
select cron.schedule('eran-push-retry', '* * * * *', 'select public.push_retry()');

select (select count(*) from cron.job where jobname = 'eran-push-retry') as retry_job;
