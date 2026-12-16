-- Daily steps and activities per client (16.12.2026)
create table if not exists public.activity_days (
  client_id uuid not null references public.clients on delete cascade,
  day date not null,
  steps int not null default 0 check (steps between 0 and 100000),
  items jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  primary key (client_id, day)
);
alter table public.activity_days enable row level security;
drop policy if exists "own or trainer read" on public.activity_days;
drop policy if exists "own insert" on public.activity_days;
drop policy if exists "own update" on public.activity_days;
create policy "own or trainer read" on public.activity_days for select using (client_id = auth.uid() or public.is_trainer());
create policy "own insert" on public.activity_days for insert with check (client_id = auth.uid());
create policy "own update" on public.activity_days for update using (client_id = auth.uid()) with check (client_id = auth.uid());
select count(*) as activity_rows from public.activity_days;
