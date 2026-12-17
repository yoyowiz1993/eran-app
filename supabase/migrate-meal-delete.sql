-- Clients can delete meals they sent (17.12.2026): removes the report and its update in Eran's feed.
create or replace function public.delete_meal_logs(p_ids uuid[]) returns setof text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.notifications
   where type = 'meal' and client_id = auth.uid()
     and ref in (select x::text from unnest(p_ids) x);
  return query
    delete from public.meal_logs
     where id = any(p_ids) and client_id = auth.uid()
    returning photo_path;
end $$;
revoke all on function public.delete_meal_logs(uuid[]) from public, anon;
grant execute on function public.delete_meal_logs(uuid[]) to authenticated;

-- a client may delete their own photos (meal photo of a deleted report)
drop policy if exists "photos delete own" on storage.objects;
create policy "photos delete own" on storage.objects for delete
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- deletions reach Eran's open app right away
do $$ begin alter publication supabase_realtime add table public.meal_logs; exception when others then null; end $$;

select count(*) as fn from pg_proc where proname = 'delete_meal_logs';
