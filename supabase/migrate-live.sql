-- Live workout presence: the client's phone reports progress, Eran sees who is training now and can send a cheer.
create table if not exists public.live_runs (
  client_id uuid primary key references public.clients(id) on delete cascade,
  plan_name text not null default '',
  started_at timestamptz not null default now(),
  total int not null default 0,
  done int not null default 0,
  cur text not null default '',
  ended boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.live_runs enable row level security;
drop policy if exists "own or trainer read" on public.live_runs;
create policy "own or trainer read" on public.live_runs for select using (client_id = auth.uid() or public.is_trainer());

create table if not exists public.live_cheers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  emoji text not null check (emoji in ('💪','🔥','👏','🚀','יאללה')),
  created_at timestamptz not null default now()
);
create index if not exists live_cheers_client on public.live_cheers (client_id, created_at desc);
alter table public.live_cheers enable row level security;
drop policy if exists "own or trainer read" on public.live_cheers;
create policy "own or trainer read" on public.live_cheers for select using (client_id = auth.uid() or public.is_trainer());

-- the client updates its own row; a new start (or a start after an ended run) pushes to Eran once
create or replace function public.live_update(p_plan text, p_total int, p_done int, p_cur text, p_end boolean default false, p_start timestamptz default null)
returns void language plpgsql security definer set search_path = public as $$
declare nm text; fresh boolean;
begin
  if not exists (select 1 from public.clients where id = auth.uid()) then raise exception 'only clients'; end if;
  select not exists (select 1 from public.live_runs where client_id = auth.uid() and not ended and started_at = coalesce(p_start, started_at) and updated_at > now() - interval '3 hours') into fresh;
  insert into public.live_runs as r (client_id, plan_name, started_at, total, done, cur, ended, updated_at)
  values (auth.uid(), left(coalesce(p_plan, ''), 80), coalesce(p_start, now()), greatest(0, least(p_total, 500)), greatest(0, least(p_done, 500)), left(coalesce(p_cur, ''), 80), coalesce(p_end, false), now())
  on conflict (client_id) do update set plan_name = excluded.plan_name, started_at = excluded.started_at, total = excluded.total, done = excluded.done, cur = excluded.cur, ended = excluded.ended, updated_at = now();
  if fresh and not coalesce(p_end, false) then
    select name into nm from public.clients where id = auth.uid();
    perform public.push_send(public.trainer_ids(), '🔴 ' || coalesce(nullif(split_part(nm, ' ', 1), ''), 'מתאמן') || ' התחיל/ה אימון',
      left(coalesce(p_plan, ''), 80) || ' · לחצו כדי לשלוח 💪', '/?go=live&c=' || auth.uid(), 'live-' || auth.uid());
  end if;
end $$;
revoke all on function public.live_update(text, int, int, text, boolean, timestamptz) from public, anon;
grant execute on function public.live_update(text, int, int, text, boolean, timestamptz) to authenticated;

-- trainer cheers, at most one every 5 seconds per client
create or replace function public.live_cheer(p_client uuid, p_emoji text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'trainer only'; end if;
  if exists (select 1 from public.live_cheers where client_id = p_client and created_at > now() - interval '5 seconds') then return; end if;
  insert into public.live_cheers (client_id, emoji) values (p_client, p_emoji);
  delete from public.live_cheers where client_id = p_client and created_at < now() - interval '2 days';
end $$;
revoke all on function public.live_cheer(uuid, text) from public, anon;
grant execute on function public.live_cheer(uuid, text) to authenticated;

do $$ begin
  begin alter publication supabase_realtime add table public.live_runs; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.live_cheers; exception when duplicate_object then null; end;
end $$;
