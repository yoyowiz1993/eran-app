-- Muse / WhatsApp connector (28.12.2026)
-- * clients can be "WhatsApp clients" (no app login) with a WhatsApp number / group name
-- * ext_logs: everything Muse logs, with its source, so Eran can review and undo it
-- * api_keys: keys Eran makes in the app for the Muse connector (only a hash is stored)

alter table public.clients add column if not exists wa_phone text check (wa_phone is null or wa_phone ~ '^\+?[0-9]{8,15}$');
alter table public.clients add column if not exists wa_group text check (wa_group is null or char_length(wa_group) <= 80);
alter table public.clients add column if not exists wa_only boolean not null default false;
create unique index if not exists clients_wa_phone on public.clients (wa_phone) where wa_phone is not null;

create table if not exists public.ext_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  kind text not null check (kind in ('weight','meal','workout','water','note')),
  day date not null,
  data jsonb not null default '{}',
  status text not null default 'ok' check (status in ('ok','review','undone')),
  source text not null default 'muse',
  source_ref text check (source_ref is null or char_length(source_ref) <= 200),
  link jsonb,
  created_at timestamptz not null default now()
);
create unique index if not exists ext_logs_source_ref on public.ext_logs (source, source_ref) where source_ref is not null;
create index if not exists ext_logs_client_day on public.ext_logs (client_id, day desc);
alter table public.ext_logs enable row level security;
drop policy if exists "trainer or own read" on public.ext_logs;
create policy "trainer or own read" on public.ext_logs for select using (public.is_trainer() or client_id = auth.uid());
-- writes only through the functions below or the connector (service role)

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid not null references public.profiles on delete cascade,
  name text not null default 'Muse' check (char_length(name) <= 40),
  prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);
alter table public.api_keys enable row level security;
drop policy if exists "trainer reads own keys" on public.api_keys;
create policy "trainer reads own keys" on public.api_keys for select using (public.is_trainer() and trainer_id = auth.uid());

-- make a key: returns the key once, keeps only its hash
create or replace function public.create_api_key(p_name text default 'Muse') returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare k text; r public.api_keys;
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  if (select count(*) from public.api_keys where trainer_id = auth.uid() and revoked_at is null) >= 5 then raise exception 'too many keys'; end if;
  k := 'mtz_' || encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.api_keys (trainer_id, name, prefix, key_hash)
    values (auth.uid(), left(coalesce(nullif(trim(p_name),''),'Muse'),40), left(k, 10), encode(extensions.digest(k, 'sha256'), 'hex'))
    returning * into r;
  return jsonb_build_object('id', r.id, 'key', k, 'prefix', r.prefix);
end $$;

create or replace function public.revoke_api_key(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  update public.api_keys set revoked_at = now() where id = p_id and trainer_id = auth.uid() and revoked_at is null;
end $$;

-- undo a logged entry and whatever it changed
create or replace function public._ext_undo(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l public.ext_logs; t text; prev jsonb; w numeric;
begin
  select * into l from public.ext_logs where id = p_id for update;
  if not found then raise exception 'not found'; end if;
  if l.status = 'undone' then return jsonb_build_object('id', l.id, 'status', 'undone'); end if;
  t := l.link->>'table'; prev := l.link->'prev';
  if t = 'checkins' then
    -- the day's weight goes back to the newest weight still logged that day, else to what it was before any of them
    update public.ext_logs set status = 'undone' where id = p_id;
    select (data->>'weight')::numeric into w from public.ext_logs
      where client_id = l.client_id and day = l.day and kind = 'weight' and status <> 'undone' order by created_at desc limit 1;
    if w is null then
      select link->'prev' into prev from public.ext_logs
        where client_id = l.client_id and day = l.day and kind = 'weight' order by created_at asc limit 1;
      if prev is null or prev = 'null'::jsonb then
        delete from public.checkins where id = (l.link->>'id')::uuid and photos = '{}'::jsonb;
      else
        update public.checkins set weight = (prev->>'weight')::numeric where id = (l.link->>'id')::uuid;
      end if;
    else
      update public.checkins set weight = w where id = (l.link->>'id')::uuid;
    end if;
  elsif t = 'workout_logs' then
    delete from public.workout_logs where id = (l.link->>'id')::uuid;
  elsif t = 'activity_days' then
    update public.activity_days set water_ml = greatest(0, water_ml - coalesce((l.data->>'ml')::int,0)), updated_at = now()
      where client_id = l.client_id and day = l.day;
  end if;
  update public.ext_logs set status = 'undone' where id = p_id;
  return jsonb_build_object('id', l.id, 'status', 'undone');
end $$;

create or replace function public.ext_log_undo(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  return public._ext_undo(p_id);
end $$;

create or replace function public.ext_log_approve(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  update public.ext_logs set status = 'ok' where id = p_id and status = 'review';
end $$;

-- trainer edits the WhatsApp details of a client
create or replace function public.set_client_wa(p_client uuid, p_phone text, p_group text) returns void
language plpgsql security definer set search_path = public as $$
declare ph text := nullif(regexp_replace(coalesce(p_phone,''), '[^0-9+]', '', 'g'), '');
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  if ph is not null and ph !~ '^\+' then ph := '+972' || regexp_replace(ph, '^0', ''); end if;
  update public.clients set wa_phone = ph, wa_group = nullif(trim(coalesce(p_group,'')),'') where id = p_client;
end $$;

revoke all on function public.create_api_key(text) from public, anon;
revoke all on function public.revoke_api_key(uuid) from public, anon;
revoke all on function public._ext_undo(uuid) from public, anon, authenticated;
revoke all on function public.ext_log_undo(uuid) from public, anon;
revoke all on function public.ext_log_approve(uuid) from public, anon;
revoke all on function public.set_client_wa(uuid, text, text) from public, anon;
grant execute on function public.create_api_key(text) to authenticated;
grant execute on function public.revoke_api_key(uuid) to authenticated;
grant execute on function public._ext_undo(uuid) to service_role;
grant execute on function public.ext_log_undo(uuid) to authenticated;
grant execute on function public.ext_log_approve(uuid) to authenticated;
grant execute on function public.set_client_wa(uuid, text, text) to authenticated;

do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'ext_logs') then
    alter publication supabase_realtime add table public.ext_logs;
  end if;
end $$;
