-- OFF search returns at most 100 per page and 10 pages per query, so walk the Israel catalogue category by category (22.12.2026)
alter table public.off_job add column if not exists slices text[] not null default '{}';
alter table public.off_job add column if not exists slice_i int not null default 1;

create or replace function public.off_step() returns void
language plpgsql security definer set search_path = public as $$
declare j public.off_job; st int; body text; n int; got int; sl text;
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
      if got < 100 or j.page >= 10 then
        -- this slice is finished: next slice, page 1
        if j.slice_i >= coalesce(array_length(j.slices, 1), 0) then
          update public.off_job set done = true, req = null, added = added + coalesce(n, 0), note = 'finished all ' || j.slice_i || ' slices', updated_at = now() where id = 1;
          perform cron.unschedule('eran-off-import');
          return;
        end if;
        update public.off_job set slice_i = slice_i + 1, page = 1, req = null, tries = 0, added = added + coalesce(n, 0), updated_at = now() where id = 1;
      else
        update public.off_job set page = page + 1, req = null, tries = 0, added = added + coalesce(n, 0), updated_at = now() where id = 1;
      end if;
    else
      delete from net._http_response where id = j.req;
      if j.tries >= 15 then
        -- give up on this slice only, move on
        update public.off_job set slice_i = least(slice_i + 1, coalesce(array_length(j.slices, 1), 1)), page = 1, req = null, tries = 0,
               note = coalesce(note, '') || ' skipped slice ' || j.slice_i || ' (' || st || ');', updated_at = now(),
               done = (j.slice_i >= coalesce(array_length(j.slices, 1), 0)) where id = 1;
        return;
      end if;
      update public.off_job set req = null, tries = tries + 1, updated_at = now() where id = 1;
    end if;
    select * into j from public.off_job where id = 1;
    if j.done then perform cron.unschedule('eran-off-import'); return; end if;
  end if;
  sl := j.slices[j.slice_i];
  update public.off_job set req = net.http_get(
      url := 'https://world.openfoodfacts.org/api/v2/search?countries_tags_en=israel&states_tags=en:nutrition-facts-completed'
             || '&fields=code,product_name,product_name_he,brands,nutriments,serving_quantity,image_front_small_url'
             || sl || '&page_size=100&page=' || j.page,
      headers := jsonb_build_object('User-Agent', 'EranPelegCoachingApp/1.0 (eran-app-nine.vercel.app)'),
      timeout_milliseconds := 90000),
    updated_at = now()
  where id = 1;
end $$;
revoke all on function public.off_step() from public, anon, authenticated;

update public.off_job set
  slices = array[
    -- protein first
    '&categories_tags_en=protein-bars', '&categories_tags_en=protein-powders', '&categories_tags_en=protein-drinks',
    '&categories_tags_en=high-protein-yogurts', '&categories_tags_en=dietary-supplements', '&categories_tags_en=bodybuilding-supplements',
    '&categories_tags_en=cereal-bars', '&categories_tags_en=energy-bars',
    -- everyday groups
    '&categories_tags_en=yogurts', '&categories_tags_en=cheeses', '&categories_tags_en=milks', '&categories_tags_en=dairy-desserts',
    '&categories_tags_en=fermented-milk-products', '&categories_tags_en=creams',
    '&categories_tags_en=meats', '&categories_tags_en=poultries', '&categories_tags_en=prepared-meats', '&categories_tags_en=fishes', '&categories_tags_en=canned-fishes',
    '&categories_tags_en=eggs', '&categories_tags_en=meat-alternatives', '&categories_tags_en=tofu',
    '&categories_tags_en=breads', '&categories_tags_en=breakfast-cereals', '&categories_tags_en=pastas', '&categories_tags_en=rices',
    '&categories_tags_en=legumes', '&categories_tags_en=hummus', '&categories_tags_en=spreads', '&categories_tags_en=nuts', '&categories_tags_en=nut-butters',
    '&categories_tags_en=salty-snacks', '&categories_tags_en=crackers', '&categories_tags_en=chips-and-fries', '&categories_tags_en=biscuits', '&categories_tags_en=cakes',
    '&categories_tags_en=chocolates', '&categories_tags_en=candies', '&categories_tags_en=ice-creams', '&categories_tags_en=desserts',
    '&categories_tags_en=sauces', '&categories_tags_en=condiments', '&categories_tags_en=soups', '&categories_tags_en=meals', '&categories_tags_en=frozen-foods',
    '&categories_tags_en=canned-foods', '&categories_tags_en=fruits-based-foods', '&categories_tags_en=vegetables-based-foods',
    '&categories_tags_en=plant-based-beverages', '&categories_tags_en=juices', '&categories_tags_en=sodas', '&categories_tags_en=energy-drinks',
    '&categories_tags_en=sweetened-beverages', '&categories_tags_en=coffees', '&categories_tags_en=teas', '&categories_tags_en=baby-foods',
    -- broad sweeps in different orders to catch the rest
    '&sort_by=created_t', '&sort_by=last_modified_t', '&sort_by=product_name', '&sort_by=nutriscore_score', '&sort_by=completeness',
    '&nutrition_grades_tags=a', '&nutrition_grades_tags=b', '&nutrition_grades_tags=c', '&nutrition_grades_tags=d', '&nutrition_grades_tags=e',
    '&nutrition_grades_tags=unknown'
  ],
  slice_i = 1, page = 1, tries = 0, req = null, added = 0, done = false, note = null, updated_at = now()
where id = 1;
select cron.schedule('eran-off-import', '20 seconds', 'select public.off_step()');
select array_length(slices, 1) as slices from public.off_job;
