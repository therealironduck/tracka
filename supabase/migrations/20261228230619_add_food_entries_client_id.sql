-- Created on the device, so that retrying after a lost response can't add the same entry twice.
alter table public.food_entries
  add column client_id uuid not null default gen_random_uuid() unique;
