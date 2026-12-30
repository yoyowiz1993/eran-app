-- Temporary exercise animations from the free ExerciseDB (30.12.2026)
-- exdb_ref holds their catalog (filled once by the exdb-sync function); exercises.anim is shown only when Eran has no video of his own.
create table if not exists public.exdb_ref (id text primary key, name text, body text[], eq text[], target text[], gif text);
alter table public.exdb_ref enable row level security;
revoke all on public.exdb_ref from anon, authenticated;
alter table public.exercises add column if not exists anim text check (anim is null or anim ~ '^https://static\.exercisedb\.dev/media/[A-Za-z0-9]+\.gif$');
