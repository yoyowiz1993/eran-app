-- Voice and video calls in the app (29.12.2026)
-- The call row tracks state; audio/video go peer to peer (WebRTC), set up over Supabase Realtime broadcast.
create table if not exists public.calls (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  caller uuid not null references public.profiles(id) on delete cascade,
  video boolean not null default false,
  status text not null default 'ringing' check (status in ('ringing','active','ended','missed','declined','busy','failed')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  ended_at timestamptz
);
create index if not exists calls_open on public.calls (created_at) where status in ('ringing','active');
alter table public.calls enable row level security;
drop policy if exists "own or trainer read" on public.calls;
create policy "own or trainer read" on public.calls for select using (client_id = auth.uid() or public.is_trainer());
revoke all on public.calls from anon, authenticated;
grant select on public.calls to authenticated;
do $$ begin
  alter publication supabase_realtime add table public.calls;
exception when duplicate_object then null; end $$;

-- may this user take part in calls of this client? (the client, or the trainer)
create or replace function public._call_party(p_client uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() = p_client or public.is_trainer();
$$;
revoke all on function public._call_party(uuid) from public, anon, authenticated;

create or replace function public.start_call(p_client uuid, p_video boolean default false) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid; nm text;
begin
  if not public._call_party(p_client) then raise exception 'not allowed'; end if;
  if exists (select 1 from public.clients where id = p_client and wa_only) then raise exception 'whatsapp client'; end if;
  -- one open call per client: close stale ones
  update public.calls set status = 'missed', ended_at = now()
   where client_id = p_client and status = 'ringing' and created_at < now() - interval '90 seconds';
  insert into public.calls (client_id, caller, video) values (p_client, auth.uid(), coalesce(p_video, false)) returning id into v_id;
  if auth.uid() = p_client then
    select name into nm from public.clients where id = p_client;
    perform public.push_send(public.trainer_ids(), '📞 ' || coalesce(nullif(nm, ''), 'מתאמן') || ' מתקשר/ת…',
      case when p_video then 'שיחת וידאו · לחצו כדי לענות' else 'שיחה קולית · לחצו כדי לענות' end, '/?call=' || v_id, 'call-' || v_id);
  else
    perform public.push_send(array[p_client], '📞 ערן מתקשר…',
      case when p_video then 'שיחת וידאו · לחצו כדי לענות' else 'שיחה קולית · לחצו כדי לענות' end, '/?call=' || v_id, 'call-' || v_id);
  end if;
  return v_id;
end $$;
revoke all on function public.start_call(uuid, boolean) from public, anon;
grant execute on function public.start_call(uuid, boolean) to authenticated;

create or replace function public.answer_call(p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare c public.calls;
begin
  select * into c from public.calls where id = p_id for update;
  if not found or not public._call_party(c.client_id) or c.caller = auth.uid() then raise exception 'not allowed'; end if;
  if c.status <> 'ringing' then return false; end if;
  update public.calls set status = 'active', answered_at = now() where id = p_id;
  return true;
end $$;
revoke all on function public.answer_call(uuid) from public, anon;
grant execute on function public.answer_call(uuid) to authenticated;

-- closes a call once and writes a line in the chat ("שיחה קולית · 3:12" / "שיחה שלא נענתה")
create or replace function public._finish_call(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare c public.calls; d int; t text;
begin
  select * into c from public.calls where id = p_id for update;
  if not found or c.status not in ('ringing','active') then return; end if;
  if p_status not in ('ended','missed','declined','busy','failed') then p_status := 'ended'; end if;
  if c.status = 'active' and p_status in ('missed','declined','busy') then p_status := 'ended'; end if;
  if c.status = 'ringing' and p_status = 'ended' then p_status := 'missed'; end if;
  update public.calls set status = p_status, ended_at = now() where id = p_id;
  d := case when c.answered_at is null then 0 else extract(epoch from now() - c.answered_at)::int end;
  t := case p_status
         when 'missed' then 'שיחה שלא נענתה'
         when 'declined' then 'שיחה שנדחתה'
         when 'busy' then 'שיחה שלא נענתה (תפוס)'
         when 'failed' then 'השיחה לא התחברה'
         else case when c.video then 'שיחת וידאו' else 'שיחה קולית' end end;
  insert into public.messages (client_id, sender, body, ref)
  values (c.client_id, c.caller, '', jsonb_build_object('k', 'call', 't', t, 's', case when d > 0 then (d / 60) || ':' || lpad((d % 60)::text, 2, '0') else '' end,
                                                         'st', p_status, 'v', c.video, 'id', c.id, 'dur', d));
end $$;
revoke all on function public._finish_call(uuid, text) from public, anon, authenticated;

create or replace function public.end_call(p_id uuid, p_status text default 'ended') returns void
language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  select client_id into cid from public.calls where id = p_id;
  if cid is null or not public._call_party(cid) then raise exception 'not allowed'; end if;
  perform public._finish_call(p_id, p_status);
end $$;
revoke all on function public.end_call(uuid, text) from public, anon;
grant execute on function public.end_call(uuid, text) to authenticated;

-- safety net: ringing calls nobody closed, and calls left open (a phone died mid-call)
create or replace function public.call_sweep() returns void
language plpgsql security definer set search_path = public as $$
declare r record;
begin
  for r in select id from public.calls where status = 'ringing' and created_at < now() - interval '90 seconds' loop
    perform public._finish_call(r.id, 'missed');
  end loop;
  for r in select id from public.calls where status = 'active' and answered_at < now() - interval '4 hours' loop
    perform public._finish_call(r.id, 'ended');
  end loop;
end $$;
revoke all on function public.call_sweep() from public, anon, authenticated;
do $$ begin perform cron.unschedule('eran-call-sweep'); exception when others then null; end $$;
select cron.schedule('eran-call-sweep', '* * * * *', 'select public.call_sweep()');

-- chat push: the call lines need their own wording; a finished call that was answered sends no push
create or replace function public.trg_push_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare nm text; txt text;
begin
  if new.ref->>'k' = 'call' then
    if new.ref->>'st' not in ('missed','busy') then return new; end if;
    txt := '📞 ' || (new.ref->>'t');
  else
  txt := case
    when new.audio_path is not null then '🎤 הודעה קולית'
    when new.media_kind = 'image' then '📷 תמונה' || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    when new.media_kind = 'video' then '🎥 סרטון' || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    when new.ref is not null then '📎 ' || coalesce(new.ref->>'t', '') || coalesce(nullif(' · ' || left(new.body, 120), ' · '), '')
    else left(new.body, 140) end;
  end if;
  if new.sender = new.client_id then
    select name into nm from public.clients where id = new.client_id;
    perform public.push_send(public.trainer_ids(), coalesce(nullif(nm, ''), 'מתאמן') || ' · הודעה חדשה', txt, '/?go=chat&c=' || new.client_id, 'chat-' || new.client_id);
  else
    perform public.push_send(array[new.client_id], 'הודעה חדשה מערן', txt, '/?go=chat', 'chat');
  end if;
  return new;
end $$;
