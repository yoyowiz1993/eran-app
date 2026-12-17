-- Profile pictures (17.12.2026): one photo per user (clients and Eran).
alter table public.profiles add column if not exists avatar text;

-- clients can see the trainer's name and photo (they already see their own row)
drop policy if exists "read trainers" on public.profiles;
create policy "read trainers" on public.profiles for select using (auth.uid() is not null and role = 'trainer');

-- set or clear your own photo; the path must be in your own folder
create or replace function public.set_avatar(p_path text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_path is not null and split_part(p_path, '/', 1) <> auth.uid()::text then raise exception 'bad path'; end if;
  update public.profiles set avatar = p_path where id = auth.uid();
end $$;
revoke all on function public.set_avatar(text) from public, anon;
grant execute on function public.set_avatar(text) to authenticated;

-- private bucket, one folder per user
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', false) on conflict do nothing;
drop policy if exists "avatars read" on storage.objects;
drop policy if exists "avatars write" on storage.objects;
drop policy if exists "avatars delete" on storage.objects;
-- you, the trainer, and anyone looking at the trainer's photo
create policy "avatars read" on storage.objects for select using (
  bucket_id = 'avatars' and auth.uid() is not null and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_trainer()
    or exists (select 1 from public.profiles p where p.id::text = (storage.foldername(name))[1] and p.role = 'trainer')));
create policy "avatars write" on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars delete" on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

select (select count(*) from storage.buckets where id = 'avatars') as bucket,
       (select count(*) from information_schema.columns where table_name = 'profiles' and column_name = 'avatar') as col;
