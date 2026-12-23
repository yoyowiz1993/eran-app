-- Chat v3 (23.12.2026): voice note "listened" mark, edit within 15 minutes, delete for everyone.
alter table public.messages add column if not exists played_at timestamptz;
alter table public.messages add column if not exists edited_at timestamptz;
alter table public.messages add column if not exists deleted_at timestamptz;

alter table public.messages drop constraint if exists messages_has_content;
alter table public.messages add constraint messages_has_content
  check (deleted_at is not null or body <> '' or audio_path is not null or media_path is not null or ref is not null);

-- the person who received a voice note marks it as listened
create or replace function public.mark_played(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update public.messages set played_at = now()
   where id = p_id and played_at is null and audio_path is not null and sender <> auth.uid()
     and (client_id = auth.uid() or public.is_trainer());
end $$;

-- the sender fixes the text of their own message, up to 15 minutes after sending
create or replace function public.edit_msg(p_id uuid, p_body text) returns void
language plpgsql security definer set search_path = public as $$
declare b text := btrim(coalesce(p_body, ''));
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if char_length(b) > 2000 then raise exception 'too long'; end if;
  update public.messages set body = b, edited_at = now()
   where id = p_id and sender = auth.uid() and deleted_at is null and audio_path is null
     and created_at > now() - interval '15 minutes'
     and (b <> '' or media_path is not null or ref is not null);
  if not found then raise exception 'cannot edit'; end if;
end $$;

-- the sender deletes their own message for both sides; returns the files it pointed to
create or replace function public.delete_msg(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a text; md text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select audio_path, media_path into a, md from public.messages
   where id = p_id and sender = auth.uid() and deleted_at is null for update;
  if not found then raise exception 'cannot delete'; end if;
  update public.messages
     set body = '', audio_path = null, dur = null, media_path = null, media_kind = null, ref = null,
         reactions = '{}', deleted_at = now()
   where id = p_id;
  return jsonb_build_object('audio', a, 'media', md);
end $$;

revoke all on function public.mark_played(uuid) from public, anon;
revoke all on function public.edit_msg(uuid, text) from public, anon;
revoke all on function public.delete_msg(uuid) from public, anon;
grant execute on function public.mark_played(uuid) to authenticated;
grant execute on function public.edit_msg(uuid, text) to authenticated;
grant execute on function public.delete_msg(uuid) to authenticated;

-- let senders remove their own files from storage after deleting a message
drop policy if exists "voice delete own" on storage.objects;
create policy "voice delete own" on storage.objects for delete
  using (bucket_id = 'voice' and owner = auth.uid());
drop policy if exists "chat delete own" on storage.objects;
create policy "chat delete own" on storage.objects for delete
  using (bucket_id = 'chat' and owner = auth.uid());

select (select count(*) from information_schema.columns where table_name = 'messages' and column_name in ('played_at','edited_at','deleted_at')) as cols,
       (select count(*) from pg_proc where proname in ('mark_played','edit_msg','delete_msg')) as fns,
       (select count(*) from pg_policies where policyname in ('voice delete own','chat delete own')) as pols;
