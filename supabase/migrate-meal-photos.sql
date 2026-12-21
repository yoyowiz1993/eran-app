-- Several photos per meal report (21.12.2026)
alter table public.meal_logs add column if not exists photo_paths text[] not null default '{}';
alter table public.meal_logs drop constraint if exists meal_logs_photo_paths_max;
alter table public.meal_logs add constraint meal_logs_photo_paths_max check (coalesce(array_length(photo_paths, 1), 0) <= 10);
-- deleting a report returns every photo path so the app can remove the files
create or replace function public.delete_meal_logs(p_ids uuid[]) returns setof text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.notifications
   where type = 'meal' and client_id = auth.uid()
     and ref in (select x::text from unnest(p_ids) x);
  return query
    with d as (
      delete from public.meal_logs
       where id = any(p_ids) and client_id = auth.uid()
      returning photo_path, photo_paths)
    select distinct p from d, unnest(array_append(d.photo_paths, d.photo_path)) as p where p is not null;
end $$;
revoke all on function public.delete_meal_logs(uuid[]) from public, anon;
grant execute on function public.delete_meal_logs(uuid[]) to authenticated;
select (select count(*) from information_schema.columns where table_name='meal_logs' and column_name='photo_paths') as col,
       (select count(*) from pg_proc where proname='delete_meal_logs') as fn;
