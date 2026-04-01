-- FieldRouteOS Database Schema
-- Run this in your Supabase SQL Editor to set up the tables

-- Enable RLS
alter database postgres set "app.jwt_secret" to '';

-- Photographers
create table if not exists photographers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  label text,
  address text not null,
  latitude float not null,
  longitude float not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  color text,
  max_distance_miles float
);

-- Shoots
create table if not exists shoots (
  id uuid primary key default gen_random_uuid(),
  title text,
  address text not null,
  latitude float not null,
  longitude float not null,
  shoot_date date,
  notes text,
  created_at timestamptz default now()
);

-- Assignments (V2)
create table if not exists assignments (
  id uuid primary key default gen_random_uuid(),
  shoot_id uuid references shoots(id) on delete cascade,
  photographer_id uuid references photographers(id) on delete cascade,
  distance_miles float,
  status text default 'pending',
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table photographers enable row level security;
alter table shoots enable row level security;
alter table assignments enable row level security;

-- RLS Policies: allow authenticated users full access
create policy "Authenticated users can read photographers"
  on photographers for select
  to authenticated
  using (true);

create policy "Authenticated users can insert photographers"
  on photographers for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update photographers"
  on photographers for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete photographers"
  on photographers for delete
  to authenticated
  using (true);

create policy "Authenticated users can read shoots"
  on shoots for select
  to authenticated
  using (true);

create policy "Authenticated users can insert shoots"
  on shoots for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update shoots"
  on shoots for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete shoots"
  on shoots for delete
  to authenticated
  using (true);

create policy "Authenticated users can read assignments"
  on assignments for select
  to authenticated
  using (true);

create policy "Authenticated users can insert assignments"
  on assignments for insert
  to authenticated
  with check (true);

create policy "Authenticated users can update assignments"
  on assignments for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated users can delete assignments"
  on assignments for delete
  to authenticated
  using (true);
