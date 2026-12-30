-- Group challenges (30.12.2026)
-- Eran starts a challenge (steps / workouts / water, between two dates). Clients choose to join.
-- The leaderboard shows members only: first name, photo and score. Scores come from data the app already has.
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 60),
  kind text not null check (kind in ('steps','workouts','water')),
  starts date not null,
  ends date not null,
  goal int check (goal is null or goal between 1 and 10000000),
  prize text check (prize is null or char_length(prize) <= 120),
  created_by uuid not null default auth.uid() references public.profiles(id),
  created_at timestamptz not null default now(),
  check (ends >= starts and ends - starts <= 92)
);
create table if not exists public.challenge_members (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (challenge_id, client_id)
);
alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;
revoke all on public.challenges, public.challenge_members from anon, authenticated;
grant select on public.challenges, public.challenge_members to authenticated;
drop policy if exists "all signed in read" on public.challenges;
create policy "all signed in read" on public.challenges for select to authenticated using (true);
drop policy if exists "own or trainer read" on public.challenge_members;
create policy "own or trainer read" on public.challenge_members for select to authenticated using (client_id = auth.uid() or public.is_trainer());
do $$ begin alter publication supabase_realtime add table public.challenges; exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.challenge_members; exception when duplicate_object then null; end $$;

create or replace function public.challenge_create(p_title text, p_kind text, p_starts date, p_ends date, p_goal int default null, p_prize text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if not public.is_trainer() then raise exception 'only the trainer'; end if;
  insert into public.challenges (title, kind, starts, ends, goal, prize) values (trim(p_title), p_kind, p_starts, p_ends, p_goal, nullif(trim(p_prize), ''))
  returning id into v;
  perform public.push_send(array(select id from public.clients where not coalesce(wa_only, false) and approved_at is not null),
    '🏆 אתגר חדש מערן', trim(p_title) || ' · לחצו כדי להצטרף', '/?go=challenge&ch=' || v, 'challenge-' || v);
  return v;
end $$;
revoke all on function public.challenge_create(text, text, date, date, int, text) from public, anon;
grant execute on function public.challenge_create(text, text, date, date, int, text) to authenticated;

create or replace function public.challenge_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_trainer() then raise exception 'only the trainer'; end if;
  delete from public.challenges where id = p_id;
end $$;
revoke all on function public.challenge_delete(uuid) from public, anon;
grant execute on function public.challenge_delete(uuid) to authenticated;

create or replace function public.challenge_join(p_id uuid, p_join boolean default true) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.clients where id = auth.uid()) then raise exception 'only clients join'; end if;
  if p_join then
    if not exists (select 1 from public.challenges where id = p_id and ends >= (now() at time zone 'Asia/Jerusalem')::date) then raise exception 'challenge ended'; end if;
    insert into public.challenge_members (challenge_id, client_id) values (p_id, auth.uid()) on conflict do nothing;
  else
    delete from public.challenge_members where challenge_id = p_id and client_id = auth.uid();
  end if;
end $$;
revoke all on function public.challenge_join(uuid, boolean) from public, anon;
grant execute on function public.challenge_join(uuid, boolean) to authenticated;

-- leaderboard: visible to the trainer and to members of that challenge only
create or replace function public.challenge_board(p_id uuid)
returns table (client_id uuid, name text, avatar text, score bigint, days int)
language plpgsql stable security definer set search_path = public as $$
declare c public.challenges;
begin
  select * into c from public.challenges where id = p_id;
  if not found then return; end if;
  if not (public.is_trainer() or exists (select 1 from public.challenge_members m where m.challenge_id = p_id and m.client_id = auth.uid())) then
    raise exception 'join to see the board';
  end if;
  return query
  with mem as (select m.client_id from public.challenge_members m where m.challenge_id = p_id),
  days as (select generate_series(c.starts, least(c.ends, (now() at time zone 'Asia/Jerusalem')::date), interval '1 day')::date d),
  steps as (
    select mem.client_id cid, d.d, greatest(coalesce(a.steps, 0), coalesce(h.steps, 0)) v
    from mem cross join days d
    left join public.activity_days a on a.client_id = mem.client_id and a.day = d.d
    left join public.health_days h on h.client_id = mem.client_id and h.day = d.d
  ),
  sc as (
    select mem.client_id cid,
      case c.kind
        when 'steps' then (select coalesce(sum(v), 0) from steps s where s.cid = mem.client_id)
        when 'water' then (select coalesce(sum(a.water_ml), 0) from public.activity_days a where a.client_id = mem.client_id and a.day between c.starts and c.ends)
        else (select count(*) from public.workout_logs w where w.client_id = mem.client_id and (w.ended_at at time zone 'Asia/Jerusalem')::date between c.starts and c.ends)
      end::bigint score,
      case c.kind
        when 'steps' then (select count(*) from steps s where s.cid = mem.client_id and s.v > 0)
        when 'water' then (select count(*) from public.activity_days a where a.client_id = mem.client_id and a.day between c.starts and c.ends and a.water_ml > 0)
        else (select count(distinct (w.ended_at at time zone 'Asia/Jerusalem')::date) from public.workout_logs w where w.client_id = mem.client_id and (w.ended_at at time zone 'Asia/Jerusalem')::date between c.starts and c.ends)
      end::int days
    from mem
  )
  select sc.cid, split_part(coalesce(nullif(cl.name, ''), p.name, 'מתאמן'), ' ', 1), p.avatar, sc.score, sc.days
  from sc join public.clients cl on cl.id = sc.cid left join public.profiles p on p.id = sc.cid
  order by sc.score desc, sc.days desc;
end $$;
revoke all on function public.challenge_board(uuid) from public, anon;
grant execute on function public.challenge_board(uuid) to authenticated;
