-- Product photos from Open Food Facts + finish the Israel import with bigger pages (22.12.2026)
alter table public.products add column if not exists image_url text;
alter table public.products drop constraint if exists products_image_url_ok;
alter table public.products add constraint products_image_url_ok
  check (image_url is null or image_url ~ '^https://(images|static)\.openfoodfacts\.org/[A-Za-z0-9/._-]+$');

-- anyone signed in may fill a missing photo, but only with an Open Food Facts image link
create or replace function public.set_product_image(p_id uuid, p_url text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_url !~ '^https://(images|static)\.openfoodfacts\.org/[A-Za-z0-9/._-]+$' then raise exception 'bad image link'; end if;
  update public.products set image_url = p_url where id = p_id and image_url is null;
end $$;
revoke all on function public.set_product_image(uuid, text) from public, anon;
grant execute on function public.set_product_image(uuid, text) to authenticated;

create or replace function public.off_import(p_ids bigint[]) returns table(pages_ok int, seen int, added int)
language plpgsql security definer set search_path = public as $$
declare r record; n_ok int := 0; n_seen int := 0; n_add int := 0; k int;
begin
  added := 0;
  for r in select id, content from net._http_response where id = any(p_ids) and status_code = 200 loop
    n_ok := n_ok + 1;
    with src as (
      select p from jsonb_array_elements((r.content::jsonb)->'products') p
    ), rows as (
      select
        p->>'code' as code,
        left(btrim(coalesce(nullif(btrim(p->>'product_name_he'), ''), nullif(btrim(p->>'product_name'), ''))), 120) as name,
        left(btrim(split_part(coalesce(p->>'brands', ''), ',', 1)), 80) as brand,
        coalesce(public.off_num(p->'nutriments'->>'energy-kcal_100g'), public.off_num(p->'nutriments'->>'energy_100g') / 4.184) as kcal,
        public.off_num(p->'nutriments'->>'proteins_100g') as pr,
        public.off_num(p->'nutriments'->>'carbohydrates_100g') as ca,
        public.off_num(p->'nutriments'->>'fat_100g') as fa,
        public.off_num(p->>'serving_quantity') as sq,
        case when coalesce(p->>'image_front_small_url', p->>'image_front_url', '') ~ '^https://(images|static)\.openfoodfacts\.org/[A-Za-z0-9/._-]+$'
             then coalesce(p->>'image_front_small_url', p->>'image_front_url') end as img
      from src
    ), ok as (
      select * from rows
      where code ~ '^[0-9]{8,14}$' and name is not null and name <> ''
        and kcal between 0 and 950 and pr between 0 and 100 and ca between 0 and 100 and fa between 0 and 100
        and pr + ca + fa <= 105
        and abs(kcal - (pr*4 + ca*4 + fa*9)) <= greatest(60, kcal * 0.5)
    ), ins as (
      insert into public.products (barcode, name, brand, kcal, p, c, f, serving_g, source, created_by, image_url)
      select distinct on (code) code, name, brand, round(kcal::numeric, 1), round(pr::numeric, 1), round(ca::numeric, 1), round(fa::numeric, 1),
             case when sq between 1 and 3000 then round(sq::numeric, 1) end, 'off', null, img
      from ok
      on conflict (barcode) do update set image_url = coalesce(public.products.image_url, excluded.image_url)
      returning (xmax = 0) as is_new
    )
    select (select count(*) from src), (select count(*) from ins where is_new) into k, n_add;
    n_seen := n_seen + k;
    added := added + n_add;
  end loop;
  pages_ok := n_ok; seen := n_seen;
  return next;
end $$;
revoke all on function public.off_import(bigint[]) from public, anon, authenticated;

-- the job: same as before, now asks for the photo too; bigger pages (OFF allows 10 pages per search)
create or replace function public.off_step() returns void
language plpgsql security definer set search_path = public as $$
declare j public.off_job; st int; body text; n int; got int;
begin
  select * into j from public.off_job where id = 1 for update;
  if j.done then return; end if;
  if j.req is not null then
    select status_code, content into st, body from net._http_response where id = j.req;
    if st is null then
      if j.updated_at < now() - interval '3 minutes' then update public.off_job set req = null, tries = tries + 1, updated_at = now() where id = 1; end if;
      return;
    end if;
    if st = 200 then
      got := coalesce(jsonb_array_length((body::jsonb)->'products'), 0);
      select added into n from public.off_import(array[j.req]);
      delete from net._http_response where id = j.req;
      if got = 0 or j.page >= 10 then
        update public.off_job set done = true, req = null, added = added + coalesce(n, 0), note = 'finished at page ' || j.page, updated_at = now() where id = 1;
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
             || '&fields=code,product_name,product_name_he,brands,nutriments,serving_quantity,image_front_small_url&sort_by=unique_scans_n'
             || '&page_size=' || j.size || '&page=' || j.page,
      headers := jsonb_build_object('User-Agent', 'EranPelegCoachingApp/1.0 (eran-app-nine.vercel.app)'),
      timeout_milliseconds := 120000),
    updated_at = now()
  where id = 1;
end $$;
revoke all on function public.off_step() from public, anon, authenticated;

update public.off_job set page = 1, size = 1000, tries = 0, req = null, added = 0, done = false, note = null, updated_at = now() where id = 1;
select cron.schedule('eran-off-import', '30 seconds', 'select public.off_step()');
select (select count(*) from information_schema.columns where table_name='products' and column_name='image_url') as col,
       (select count(*) from pg_proc where proname='set_product_image') as fn;
