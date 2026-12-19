-- Water tracking (19.12.2026)
alter table public.activity_days add column if not exists water_ml int not null default 0 check (water_ml between 0 and 15000);
alter table public.clients add column if not exists water_goal int check (water_goal is null or water_goal between 500 and 8000);
select (select count(*) from information_schema.columns where table_name='activity_days' and column_name='water_ml')
     + (select count(*) from information_schema.columns where table_name='clients' and column_name='water_goal') as cols;
