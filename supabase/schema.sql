-- NOTE: these tables already existed in the Supabase project (workshop setup).
-- The app code matches the REAL column names below:
--   profiles.gender    (exposed as `sex` in the app via select alias)
--   generations.board_url, generations.storage_path
-- `create table if not exists` will NOT alter an existing table — kept here for reference.

-- Profiles: one row per Clerk user (onboarding form data)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  name text not null,
  age int not null check (age >= 1 and age <= 120),
  gender text not null check (gender in ('male', 'female', 'other')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Generations: each AI styling board generated for a user
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  analysis_type text not null,
  board_url text,
  storage_path text,
  created_at timestamptz not null default now()
);

create index if not exists generations_clerk_user_id_idx
  on public.generations (clerk_user_id, created_at desc);
