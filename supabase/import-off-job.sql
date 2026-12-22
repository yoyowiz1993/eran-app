-- Self-driving Open Food Facts import: one small page at a time, retries on 503, stops when done (22.12.2026)
create table if not exists public.off_job (
  id int primary key default 1 check (id = 1),
  page int not null default 1,
  size int not null default 250,
  req bigint,
  tries int not null default 0,
  added int not null default 0,
  done boolean not null default false,
  note text,
  updated_at timestamptz not null default now()
);
alter table public.off_job enable row level security;   -- no policies: not reachable from the app
insert into public.off_job (id) values (1) on conflict (id) do nothing;

create or replace function public.off_step() returns void
language plpgsql security definer set search_path = public as $$
declare j public.off_job; st int; body text; n int; got int;
begin
  select * into j from public.off_job where id = 1 for update;
  if j.done then return; end if;
  if j.req is not null then
    select status_code, content into st, body from net._http_response where id = j.req;
    if st is null then
      -- still waiting; give up on it after ~2 minutes
      if j.updated_at < now() - interval '2 minutes' then update public.off_job set req = null, tries = tries + 1, updated_at = now() where id = 1; end if;
      return;
    end if;
    if st = 200 then
      got := coalesce(jsonb_array_length((body::jsonb)->'products'), 0);
      select added into n from public.off_import(array[j.req]);
      delete from net._http_response where id = j.req;
      if got = 0 then
        update public.off_job set done = true, req = null, note = 'finished at page ' || j.page, updated_at = now() where id = 1;
        perform cron.unschedule('eran-off-import');
        return;
      end if;
      update public.off_job set page = page + 1, req = null, tries = 0, added = added + coalesce(n, 0), updated_at = now() where id = 1;
    else
      delete from net._http_response where id = j.req;
      if j.tries >= 40 then
        update public.off_job set done = true, req = null, note = 'stopped: page ' || j.page || ' kept failing (' || st || ')', updated_at = now() where id = 1;
        perform cron.unschedule('eran-off-import');
        return;
      end if;
      update public.off_job set req = null, tries = tries + 1, updated_at = now() where id = 1;
    end if;
    select * into j from public.off_job where id = 1;
  end if;
  update public.off_job set req = net.http_get(
      url := 'https://world.openfoodfacts.org/api/v2/search?countries_tags_en=israel&states_tags=en:nutrition-facts-completed'
             || '&fields=code,product_name,product_name_he,brands,nutriments,serving_quantity&sort_by=unique_scans_n'
             || '&page_size=' || j.size || '&page=' || j.page,
      headers := jsonb_build_object('User-Agent', 'EranPelegCoachingApp/1.0 (eran-app-nine.vercel.app)'),
      timeout_milliseconds := 90000),
    updated_at = now()
  where id = 1;
end $$;
revoke all on function public.off_step() from public, anon, authenticated;

update public.off_job set page = 1, tries = 0, req = null, done = false, note = null where id = 1;
select cron.schedule('eran-off-import', '20 seconds', 'select public.off_step()');
select 'scheduled' as status;
