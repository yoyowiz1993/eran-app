-- Apple Health sync through an iPhone Shortcut (28.12.2026)
-- health_days: one row per client per day, written only by the edge function "health" (service role)
create table if not exists public.health_days (
  client_id uuid not null references public.clients(id) on delete cascade,
  day date not null,
  steps int check (steps between 0 and 100000),
  active_kcal int check (active_kcal between 0 and 6000),
  exercise_min int check (exercise_min between 0 and 1440),
  sleep_min int check (sleep_min between 0 and 1440),
  synced_at timestamptz not null default now(),
  primary key (client_id, day)
);
alter table public.health_days enable row level security;
drop policy if exists "own or trainer read" on public.health_days;
create policy "own or trainer read" on public.health_days for select using (client_id = auth.uid() or public.is_trainer());
grant select on public.health_days to authenticated;
do $$ begin
  alter publication supabase_realtime add table public.health_days;
exception when duplicate_object then null; end $$;

-- one personal key per client; only its hash is stored
create table if not exists public.health_keys (
  client_id uuid primary key references public.clients(id) on delete cascade,
  prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);
alter table public.health_keys enable row level security;
drop policy if exists "own or trainer read" on public.health_keys;
create policy "own or trainer read" on public.health_keys for select using (client_id = auth.uid() or public.is_trainer());
revoke all on public.health_keys from anon, authenticated;
grant select (client_id, prefix, created_at, last_used_at) on public.health_keys to authenticated;

-- the client makes (or replaces) their key; it is returned once
create or replace function public.create_health_key() returns text
language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  if not exists (select 1 from public.clients where id = auth.uid()) then
    raise exception 'only a client can connect Apple Health';
  end if;
  k := 'hk_' || encode(gen_random_bytes(24), 'hex');
  insert into public.health_keys (client_id, prefix, key_hash)
  values (auth.uid(), left(k, 9), encode(digest(k, 'sha256'), 'hex'))
  on conflict (client_id) do update set prefix = excluded.prefix, key_hash = excluded.key_hash, created_at = now(), last_used_at = null;
  return k;
end $$;
revoke all on function public.create_health_key() from public, anon;
grant execute on function public.create_health_key() to authenticated;

create or replace function public.revoke_health_key() returns void
language sql security definer set search_path = public as $$
  delete from public.health_keys where client_id = auth.uid();
$$;
revoke all on function public.revoke_health_key() from public, anon;
grant execute on function public.revoke_health_key() to authenticated;
