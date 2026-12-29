-- screen errors from phones, so a crash can be found without the phone (29.12.2026)
create table if not exists public.client_errors (
  id bigserial primary key,
  user_id uuid default auth.uid(),
  msg text check (char_length(msg) <= 500),
  stack text check (char_length(stack) <= 1500),
  view text check (char_length(view) <= 80),
  ver text check (char_length(ver) <= 40),
  created_at timestamptz not null default now()
);
alter table public.client_errors enable row level security;
revoke all on public.client_errors from anon, authenticated;
grant insert (msg, stack, view, ver) on public.client_errors to authenticated;
grant usage on sequence public.client_errors_id_seq to authenticated;
drop policy if exists "insert own" on public.client_errors;
create policy "insert own" on public.client_errors for insert to authenticated with check (user_id = auth.uid());
