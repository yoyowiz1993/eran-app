-- Import Israeli products (with full nutrition) from Open Food Facts into public.products (22.12.2026)
-- Step 1 (run once): fire the page requests, e.g.
--   select public.off_fetch_pages(8);   -- returns the request ids
-- Step 2 (after ~30-60 s): select * from public.off_import(<ids>);
create extension if not exists pg_trgm;
create index if not exists products_name_trgm on public.products using gin (name gin_trgm_ops);
create index if not exists products_brand_trgm on public.products using gin (brand gin_trgm_ops);

create or replace function public.off_fetch_pages(p_pages int, p_size int default 1000) returns bigint[]
language plpgsql security definer set search_path = public as $$
declare ids bigint[] := '{}'; i int;
begin
  for i in 1..p_pages loop
    ids := ids || net.http_get(
      url := 'https://world.openfoodfacts.org/api/v2/search?countries_tags_en=israel&states_tags=en:nutrition-facts-completed'
             || '&fields=code,product_name,product_name_he,brands,nutriments,serving_quantity&sort_by=unique_scans_n'
             || '&page_size=' || p_size || '&page=' || i,
      headers := jsonb_build_object('User-Agent', 'EranPelegCoachingApp/1.0 (eran-app-nine.vercel.app)'),
      timeout_milliseconds := 120000);
  end loop;
  return ids;
end $$;

create or replace function public.off_import(p_ids bigint[]) returns table(pages_ok int, seen int, added int)
language plpgsql security definer set search_path = public as $$
declare r record; n_ok int := 0; n_seen int := 0; n_add int := 0; k int;
begin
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
        public.off_num(p->>'serving_quantity') as sq
      from src
    ), ok as (
      select * from rows
      where code ~ '^[0-9]{8,14}$' and name is not null and name <> ''
        and kcal between 0 and 950 and pr between 0 and 100 and ca between 0 and 100 and fa between 0 and 100
        and pr + ca + fa <= 105
        -- energy must roughly match the macros (drops obvious data-entry errors)
        and abs(kcal - (pr*4 + ca*4 + fa*9)) <= greatest(40, kcal * 0.35)
    ), ins as (
      insert into public.products (barcode, name, brand, kcal, p, c, f, serving_g, source, created_by)
      select distinct on (code) code, name, brand, round(kcal::numeric, 1), round(pr::numeric, 1), round(ca::numeric, 1), round(fa::numeric, 1),
             case when sq between 1 and 3000 then round(sq::numeric, 1) end, 'off', null
      from ok
      on conflict (barcode) do nothing
      returning 1
    )
    select (select count(*) from src), (select count(*) from ins) into k, n_add;
    n_seen := n_seen + k;
    added := coalesce(added, 0) + n_add;
  end loop;
  pages_ok := n_ok; seen := n_seen; added := coalesce(added, 0);
  return next;
end $$;

create or replace function public.off_num(t text) returns double precision
language plpgsql immutable as $$
begin
  if t is null or t !~ '^\s*-?[0-9]+(\.[0-9]+)?\s*$' then return null; end if;
  return t::double precision;
end $$;

revoke all on function public.off_fetch_pages(int, int) from public, anon, authenticated;
revoke all on function public.off_import(bigint[]) from public, anon, authenticated;
select 'ready' as status;
