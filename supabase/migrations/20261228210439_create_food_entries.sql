create type public.meal as enum ('breakfast', 'lunch', 'dinner', 'snack');

create table public.food_entries (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The user's local calendar day.
  day date not null,
  meal public.meal not null,
  -- In the product's unit (g or ml).
  amount numeric not null check (amount > 0 and amount <= 10000),
  -- The barcode, followed by a copy of the product at the time of logging, so that later changes
  -- to the product data don't alter past days.
  product_code text not null,
  product_name text not null,
  brand text,
  unit text check (unit in ('g', 'ml')),
  kcal_100g numeric,
  carbs_100g numeric,
  protein_100g numeric,
  fat_100g numeric,
  created_at timestamptz not null default now()
);

create index food_entries_user_id_day_idx on public.food_entries (user_id, day);

alter table public.food_entries enable row level security;

create policy "Users manage their own food entries" on public.food_entries
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Supabase grants everything to both roles by default.
revoke all on public.food_entries from anon, authenticated;
grant select, insert, update, delete on public.food_entries to authenticated;
