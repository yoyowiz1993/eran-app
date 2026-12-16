-- In-app chat between Eran and each client: text + voice notes (16.12.2026)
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
select count(*) as messages from public.messages;
