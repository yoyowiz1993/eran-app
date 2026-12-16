-- Client reminders (16.12.2026): per-client settings + an hourly job that sends push reminders.
-- Needs migrate-push.sql (push_send, push_subs, push_throttle).
create extension if not exists pg_cron;

create table if not exists public.client_prefs (
  client_id uuid primary key references public.clients on delete cascade,
  weigh_day smallint not null default 0 check (weigh_day between 0 and 6),
  weigh_hour smallint not null default 8 check (weigh_hour between 0 and 23),
  workout_days smallint[] not null default '{0,2,4}',
  workout_hour smallint not null default 17 check (workout_hour between 0 and 23),
  meal_hour smallint not null default 20 check (meal_hour between 0 and 23),
  on_weigh boolean not null default true,
  on_workout boolean not null default true,
  on_meal boolean not null default true,
  on_weekly boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.client_prefs enable row level security;
drop policy if exists "own or trainer read" on public.client_prefs;
drop policy if exists "own insert" on public.client_prefs;
drop policy if exists "own update" on public.client_prefs;
create policy "own or trainer read" on public.client_prefs for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.client_prefs for insert with check (client_id = auth.uid());
create policy "own update" on public.client_prefs for update using (client_id = auth.uid()) with check (client_id = auth.uid());

-- send once per key (protects against a job running twice)
create or replace function public.push_once(p_user uuid, p_key text, p_title text, p_body text, p_url text) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.push_throttle (key, at) values (p_key, now()) on conflict (key) do nothing;
  if found then perform public.push_send(array[p_user], p_title, p_body, p_url, split_part(p_key, ':', 1)); end if;
end $$;
revoke all on function public.push_once(uuid, text, text, text, text) from public, anon, authenticated;

-- runs every hour; all times are Israel time
create or replace function public.send_reminders() returns int
language plpgsql security definer set search_path = public as $$
declare
  t timestamp := now() at time zone 'Asia/Jerusalem';
  d date := t::date; dow int := extract(dow from t)::int; hr int := extract(hour from t)::int;
  r record; n int; sent int; cnt int := 0;
  per int; def_days smallint[];
begin
  for r in
    select c.id, c.nutrition, c.plans, p.*
    from public.clients c left join public.client_prefs p on p.client_id = c.id
    where c.approved_at is not null and exists (select 1 from public.push_subs s where s.user_id = c.id)
  loop
    -- defaults for clients who never saved settings (same as the app)
    per := least(6, greatest(1, coalesce(nullif(jsonb_array_length(coalesce(r.plans, '[]')), 0), 3)));
    def_days := case per when 1 then '{0}' when 2 then '{0,3}' when 3 then '{0,2,4}' when 4 then '{0,1,3,4}' when 5 then '{0,1,2,3,4}' else '{0,1,2,3,4,5}' end::smallint[];

    if coalesce(r.on_weigh, true) and dow = coalesce(r.weigh_day, 0) and hr = coalesce(r.weigh_hour, 8)
       and not exists (select 1 from public.checkins k where k.client_id = r.id and k.day > d - 6) then
      perform public.push_once(r.id, 'weigh:' || r.id || ':' || d, 'יום שקילה ⚖️', 'הגיע הזמן לשקילה השבועית: משקל ו-3 תמונות. לוקח דקה', '/?go=progress');
      cnt := cnt + 1;
    end if;

    if coalesce(r.on_workout, true) and dow = any(coalesce(r.workout_days, def_days)) and hr = coalesce(r.workout_hour, 17)
       and not exists (select 1 from public.workout_logs w where w.client_id = r.id and (w.ended_at at time zone 'Asia/Jerusalem')::date = d) then
      perform public.push_once(r.id, 'workout:' || r.id || ':' || d, 'היום יום אימון 💪', 'האימון שלך מחכה. יאללה מתחזקים!', '/?go=workout');
      cnt := cnt + 1;
    end if;

    n := jsonb_array_length(coalesce(r.nutrition, '[]'));
    if coalesce(r.on_meal, true) and n > 0 and hr = coalesce(r.meal_hour, 20) then
      select count(distinct meal_id) into sent from public.meal_logs m where m.client_id = r.id and m.day = d;
      if sent < n then
        perform public.push_once(r.id, 'meal:' || r.id || ':' || d, 'איך הלכו הארוחות היום? 🥗',
          case when sent = 0 then 'עוד לא שלחת ארוחות היום. כמה שניות וזה אצל ערן' else 'שלחת ' || sent || ' מתוך ' || n || ' ארוחות היום. נשארו עוד ' || (n - sent) end, '/?go=meals');
        cnt := cnt + 1;
      end if;
    end if;

    if coalesce(r.on_weekly, true) and dow = 6 and hr = 20
       and exists (select 1 from public.workout_logs w where w.client_id = r.id and w.ended_at > now() - interval '7 days'
                   union all select 1 from public.meal_logs m where m.client_id = r.id and m.day > d - 7
                   union all select 1 from public.checkins k where k.client_id = r.id and k.day > d - 7) then
      perform public.push_once(r.id, 'weekly:' || r.id || ':' || d, 'הסיכום השבועי שלך מוכן 📊', 'כנסו לראות איך היה השבוע: אימונים, תזונה ומשקל', '/?go=progress');
      cnt := cnt + 1;
    end if;
  end loop;

  delete from public.push_throttle where at < now() - interval '30 days';
  return cnt;
end $$;
revoke all on function public.send_reminders() from public, anon, authenticated;

do $$ begin perform cron.unschedule('eran-reminders'); exception when others then null; end $$;
select cron.schedule('eran-reminders', '0 * * * *', 'select public.send_reminders()');

select (select count(*) from cron.job where jobname = 'eran-reminders') as job, public.send_reminders() as sent_now;
