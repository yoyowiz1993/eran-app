-- מתחזקים עם ערן פלג – database schema
-- Run once in Supabase: SQL Editor → New query → paste → Run.

-- ============ profiles ============
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'client' check (role in ('trainer','client')),
  name text not null default '',
  created_at timestamptz not null default now()
);

create or replace function public.is_trainer() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'trainer');
$$;

-- every new auth user gets a client profile; the trainer is promoted by hand (see README)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name',''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ invites ============
create table if not exists public.invites (
  code text primary key,
  name text not null default '',
  created_at timestamptz not null default now(),
  used_by uuid references auth.users,
  used_at timestamptz
);

-- ============ clients ============
create table if not exists public.clients (
  id uuid primary key references public.profiles on delete cascade,
  name text not null,
  questionnaire jsonb not null default '{}',
  plans jsonb not null default '[]',
  nutrition jsonb not null default '[]',
  targets jsonb,
  draft jsonb,
  approved_at timestamptz,
  seen_approval boolean not null default true,
  joined_at timestamptz not null default now()
);

-- ============ banks ============
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  muscle text not null default '',
  cue text not null default '',
  link text not null default '',
  video_path text,
  place text[] not null default '{gym}',
  eq text not null default 'none',
  pat text not null default 'push',
  lvl int not null default 1,
  stress text[] not null default '{}',
  sec boolean not null default false,
  core boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  cat text not null check (cat in ('carb','protein','fat')),
  kcal numeric not null default 0,
  p numeric not null default 0,
  c numeric not null default 0,
  f numeric not null default 0,
  meals text not null default 'bld',
  tags text[] not null default '{}',
  un text not null default '',
  unp text not null default '',
  ug numeric not null default 0,
  core boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  cfg jsonb not null default '{"cut":20,"bulk":10,"prot":2,"fat":25}'
);
insert into public.settings (id) values (1) on conflict do nothing;

-- ============ client activity ============
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  plan_id text not null,
  plan_name text not null,
  started_at timestamptz not null,
  ended_at timestamptz not null default now(),
  entries jsonb not null
);

create table if not exists public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  meal_id text not null,
  meal_name text not null,
  day date not null,
  picks jsonb not null default '{}',
  photo_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  day date not null,
  weight numeric not null check (weight between 20 and 400),
  photos jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (client_id, day)
);

create table if not exists public.activity_days (
  client_id uuid not null references public.clients on delete cascade,
  day date not null,
  steps int not null default 0 check (steps between 0 and 100000),
  items jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (client_id, day)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  type text not null,
  ref text,
  text text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists workout_logs_client on public.workout_logs (client_id, ended_at desc);
create index if not exists meal_logs_client on public.meal_logs (client_id, created_at desc);
create index if not exists checkins_client on public.checkins (client_id, day);
create index if not exists notifications_new on public.notifications (read, created_at desc);

-- ============ joining with an invite ============
create or replace function public.redeem_invite(p_code text, p_questionnaire jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare v_inv public.invites; v_name text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into v_inv from public.invites where code = p_code for update;
  if not found or v_inv.used_by is not null then raise exception 'invalid invite'; end if;
  v_name := coalesce(nullif(trim(p_questionnaire->>'name'),''), 'מתאמן');
  update public.invites set used_by = auth.uid(), used_at = now() where code = p_code;
  update public.profiles set name = v_name where id = auth.uid();
  insert into public.clients (id, name, questionnaire) values (auth.uid(), v_name, p_questionnaire);
  insert into public.notifications (client_id, type, ref, text)
    values (auth.uid(), 'draft', auth.uid()::text, v_name || ' · הצטרפות – תוכנית אוטומטית ממתינה לאישור');
end $$;

-- invite details for the join screen, without exposing the table
create or replace function public.invite_info(p_code text)
returns table (name text, valid boolean) language sql stable security definer set search_path = public as $$
  select i.name, i.used_by is null from public.invites i where i.code = p_code;
$$;

-- the client marks the approval banner as seen
create or replace function public.mark_seen() returns void
language sql security definer set search_path = public as $$
  update public.clients set seen_approval = true where id = auth.uid();
$$;

-- ============ row level security ============
alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.clients enable row level security;
alter table public.exercises enable row level security;
alter table public.foods enable row level security;
alter table public.settings enable row level security;
alter table public.workout_logs enable row level security;
alter table public.meal_logs enable row level security;
alter table public.checkins enable row level security;
alter table public.activity_days enable row level security;
alter table public.notifications enable row level security;

-- drop and recreate so the script can be re-run
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "own or trainer" on public.profiles for select using (id = auth.uid() or public.is_trainer());

create policy "trainer" on public.invites for all using (public.is_trainer()) with check (public.is_trainer());

create policy "own or trainer read" on public.clients for select using (id = auth.uid() or public.is_trainer());
create policy "trainer write" on public.clients for update using (public.is_trainer()) with check (public.is_trainer());
create policy "trainer delete" on public.clients for delete using (public.is_trainer());

create policy "signed-in read" on public.exercises for select using (auth.uid() is not null);
create policy "trainer write" on public.exercises for all using (public.is_trainer()) with check (public.is_trainer());
create policy "signed-in read" on public.foods for select using (auth.uid() is not null);
create policy "trainer write" on public.foods for all using (public.is_trainer()) with check (public.is_trainer());
create policy "signed-in read" on public.settings for select using (auth.uid() is not null);
create policy "trainer write" on public.settings for update using (public.is_trainer()) with check (public.is_trainer());

create policy "own or trainer read" on public.workout_logs for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.workout_logs for insert with check (client_id = auth.uid());
create policy "own or trainer read" on public.meal_logs for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.meal_logs for insert with check (client_id = auth.uid());
create policy "own or trainer read" on public.checkins for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.checkins for insert with check (client_id = auth.uid());
create policy "own update" on public.checkins for update using (client_id = auth.uid()) with check (client_id = auth.uid());
create policy "own or trainer read" on public.activity_days for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.activity_days for insert with check (client_id = auth.uid());
create policy "own update" on public.activity_days for update using (client_id = auth.uid()) with check (client_id = auth.uid());

create policy "trainer read" on public.notifications for select using (public.is_trainer());
create policy "trainer update" on public.notifications for update using (public.is_trainer()) with check (public.is_trainer());
create policy "own insert" on public.notifications for insert with check (client_id = auth.uid());

-- ============ storage ============
-- photos/<client id>/...   private: the client and the trainer
-- videos/<exercise id>/... private: everyone signed in can watch, the trainer uploads
insert into storage.buckets (id, name, public) values ('photos','photos',false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('videos','videos',false) on conflict do nothing;

drop policy if exists "photos read" on storage.objects;
drop policy if exists "photos write" on storage.objects;
drop policy if exists "videos read" on storage.objects;
drop policy if exists "videos write" on storage.objects;
create policy "photos read" on storage.objects for select
  using (bucket_id = 'photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_trainer()));
create policy "photos write" on storage.objects for insert
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos read" on storage.objects for select
  using (bucket_id = 'videos' and auth.uid() is not null);
create policy "videos write" on storage.objects for all
  using (bucket_id = 'videos' and public.is_trainer()) with check (bucket_id = 'videos' and public.is_trainer());

-- ============ realtime: Eran's screen updates live ============
do $$ begin
  begin alter publication supabase_realtime add table public.notifications; exception when others then null; end;
  begin alter publication supabase_realtime add table public.clients; exception when others then null; end;
end $$;

-- ============ who may call the functions ============
revoke all on function public.redeem_invite(text, jsonb) from public;
revoke all on function public.mark_seen() from public;
grant execute on function public.invite_info(text) to anon, authenticated;
grant execute on function public.redeem_invite(text, jsonb) to authenticated;
grant execute on function public.mark_seen() to authenticated;
grant execute on function public.is_trainer() to authenticated;

-- ============ chat ============
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients on delete cascade,
  sender uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null default '' check (char_length(body) <= 2000),
  audio_path text,
  dur int check (dur between 0 and 600),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check (body <> '' or audio_path is not null)
);
create index if not exists messages_client on public.messages (client_id, created_at);
alter table public.messages enable row level security;
drop policy if exists "thread read" on public.messages;
drop policy if exists "thread send" on public.messages;
create policy "thread read" on public.messages for select using (client_id = auth.uid() or public.is_trainer());
create policy "thread send" on public.messages for insert with check (sender = auth.uid() and (client_id = auth.uid() or public.is_trainer()));

-- read receipts: only the other side's messages, only in your own thread
create or replace function public.mark_msgs_read(p_client uuid) returns void
language sql security definer set search_path = public as $$
  update public.messages set read_at = now()
  where client_id = p_client and read_at is null and sender <> auth.uid()
    and (p_client = auth.uid() or public.is_trainer());
$$;
revoke all on function public.mark_msgs_read(uuid) from public;
grant execute on function public.mark_msgs_read(uuid) to authenticated;

do $$ begin alter publication supabase_realtime add table public.messages; exception when others then null; end $$;

-- voice notes: private bucket, one folder per client thread
insert into storage.buckets (id, name, public) values ('voice','voice',false) on conflict do nothing;
drop policy if exists "voice read" on storage.objects;
drop policy if exists "voice write" on storage.objects;
create policy "voice read" on storage.objects for select
  using (bucket_id = 'voice' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_trainer()));
create policy "voice write" on storage.objects for insert
  with check (bucket_id = 'voice' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_trainer()));

-- ============ push notifications: see migrate-push.sql ============
