-- Barcode scanner + foods outside the menu (22.12.2026)
-- products: shared catalogue. Anyone signed in finds it; scan once, everyone after finds it.
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  barcode text unique check (barcode is null or barcode ~ '^[0-9]{6,14}$'),
  name text not null check (char_length(name) between 1 and 120),
  brand text not null default '' check (char_length(brand) <= 80),
  kcal numeric not null check (kcal between 0 and 950),
  p numeric not null default 0 check (p between 0 and 100),
  c numeric not null default 0 check (c between 0 and 100),
  f numeric not null default 0 check (f between 0 and 100),
  serving_g numeric check (serving_g is null or serving_g between 1 and 3000),
  serving_name text not null default '' check (char_length(serving_name) <= 40),
  source text not null default 'user' check (source in ('user','off')),
  created_by uuid not null default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.products alter column created_by drop not null;
alter table public.products enable row level security;
drop policy if exists "products read" on public.products;
drop policy if exists "products add" on public.products;
drop policy if exists "products fix" on public.products;
drop policy if exists "products remove" on public.products;
create policy "products read" on public.products for select using (auth.uid() is not null);
create policy "products add" on public.products for insert with check (created_by = auth.uid());
create policy "products fix" on public.products for update using (created_by = auth.uid() or public.is_trainer()) with check (true);
create policy "products remove" on public.products for delete using (public.is_trainer());

-- Eran's food bank can hold a barcode too
alter table public.foods add column if not exists barcode text;

-- food_logs: what a client ate that is not (or not only) on the menu
create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null default auth.uid() references public.clients on delete cascade,
  day date not null,
  meal text not null default '' check (char_length(meal) <= 60),
  name text not null check (char_length(name) between 1 and 140),
  grams numeric not null check (grams > 0 and grams <= 5000),
  kcal numeric not null check (kcal between 0 and 20000),
  p numeric not null default 0, c numeric not null default 0, f numeric not null default 0,
  product_id uuid references public.products on delete set null,
  barcode text,
  created_at timestamptz not null default now()
);
create index if not exists food_logs_client on public.food_logs (client_id, day);
alter table public.food_logs enable row level security;
drop policy if exists "food logs read" on public.food_logs;
drop policy if exists "food logs add" on public.food_logs;
drop policy if exists "food logs remove" on public.food_logs;
create policy "food logs read" on public.food_logs for select using (client_id = auth.uid() or public.is_trainer());
create policy "food logs add" on public.food_logs for insert with check (client_id = auth.uid());
create policy "food logs remove" on public.food_logs for delete using (client_id = auth.uid());

-- deleting an entry also removes its line from Eran's updates
create or replace function public.delete_food_log(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from public.notifications where type = 'food' and client_id = auth.uid() and ref = p_id::text;
  delete from public.food_logs where id = p_id and client_id = auth.uid();
end $$;
revoke all on function public.delete_food_log(uuid) from public, anon;
grant execute on function public.delete_food_log(uuid) to authenticated;

do $$ begin alter publication supabase_realtime add table public.food_logs; exception when others then null; end $$;

select (select count(*) from pg_tables where tablename in ('products','food_logs')) as tables,
       (select count(*) from information_schema.columns where table_name='foods' and column_name='barcode') as col,
       (select count(*) from pg_proc where proname='delete_food_log') as fn;
