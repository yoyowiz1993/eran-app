-- Chat v2: photos/videos, replies, shared cards, trainer quick replies (18.12.2026)
alter table public.messages add column if not exists media_path text;
alter table public.messages add column if not exists media_kind text check (media_kind in ('image','video'));
alter table public.messages add column if not exists reply_to uuid references public.messages on delete set null;
alter table public.messages add column if not exists ref jsonb check (ref is null or octet_length(ref::text) <= 600);
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.messages'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) like '%audio_path IS NOT NULL%' loop
    execute format('alter table public.messages drop constraint %I', r.conname);
  end loop;
end $$;
alter table public.messages drop constraint if exists messages_has_content;
alter table public.messages add constraint messages_has_content
  check (body <> '' or audio_path is not null or media_path is not null or ref is not null);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat','chat',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "chat read" on storage.objects;
drop policy if exists "chat write" on storage.objects;
create policy "chat read" on storage.objects for select
  using (bucket_id = 'chat' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_trainer()));
create policy "chat write" on storage.objects for insert
  with check (bucket_id = 'chat' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_trainer()));

create table if not exists public.quick_replies (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  pos int not null default 0
);
alter table public.quick_replies enable row level security;
drop policy if exists "own quick replies" on public.quick_replies;
create policy "own quick replies" on public.quick_replies for all
  using (owner = auth.uid()) with check (owner = auth.uid() and public.is_trainer());

create or replace function public.trg_push_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare nm text; txt text;
begin
  txt := case
    when new.audio_path is not null then '🎤 הודעה קולית'
    when new.media_kind = 'image' then '📷 תמונה' || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    when new.media_kind = 'video' then '🎥 סרטון' || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    when new.ref is not null then '📎 ' || coalesce(new.ref->>'t', '') || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    else left(new.body, 140) end;
  if new.sender = new.client_id then
    select name into nm from public.clients where id = new.client_id;
    perform public.push_send(public.trainer_ids(), coalesce(nullif(nm, ''), 'מתאמן') || ' · הודעה חדשה', txt, '/?go=chat&c=' || new.client_id, 'chat-' || new.client_id);
  else
    perform public.push_send(array[new.client_id], 'הודעה חדשה מערן', txt, '/?go=chat', 'chat');
  end if;
  return new;
end $$;
select (select count(*) from information_schema.columns where table_name='messages' and column_name in ('media_path','media_kind','reply_to','ref')) as cols,
       (select count(*) from storage.buckets where id='chat') as bucket,
       (select count(*) from pg_tables where tablename='quick_replies') as qr;
