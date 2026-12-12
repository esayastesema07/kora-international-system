-- Run this in your Supabase SQL Editor to enable shared multi-device sync
create table if not exists public.kora_system_state (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz default now()
);

alter table public.kora_system_state enable row level security;

drop policy if exists "Allow public read/write on kora_system_state" on public.kora_system_state;
create policy "Allow public read/write on kora_system_state"
  on public.kora_system_state
  for all
  using (true)
  with check (true);

insert into public.kora_system_state (id, payload)
values (
  'main',
  '{
    "siteActive": {
      "lumora_store": true,
      "tokkumaa_association": true,
      "afoosha_tokkummaa": true
    },
    "categories": [
      {"id": "HEALTH", "label": "Hospitals & Clinics"},
      {"id": "RENTAL", "label": "Property & House Rentals"},
      {"id": "SERVICE", "label": "Technicians & Brokers"},
      {"id": "FURNITURE", "label": "Furniture & Craft"},
      {"id": "BUY_SELL", "label": "Global Buy & Sell"}
    ],
    "members": [],
    "listings": []
  }'::jsonb
)
on conflict (id) do nothing;
