-- =============================================================================
-- Student Login & Data Management Portal - Supabase Database Schema
-- =============================================================================
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query
--
-- What this script creates:
--   1. public.students table (linked to auth.users via user_id)
--   2. Helpful indexes and unique constraint per student register number
--   3. Row Level Security (RLS) enabled + SELECT/INSERT/UPDATE/DELETE policies
--   4. Trigger to auto-update updated_at on record changes
--   5. Trigger to auto-create initial student record when a user signs up
-- =============================================================================

-- Enable pgcrypto if gen_random_uuid() is not already available
create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Create the students table
-- -----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  register_number text not null,
  date_of_birth date,
  gender text check (gender is null or gender in ('Male', 'Female', 'Non-Binary', 'Prefer not to say')),
  email text not null,
  phone_number text,
  department text,
  year_of_study text,
  college_name text,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Fast lookups by authenticated user
create index if not exists idx_students_user_id
  on public.students (user_id);

-- Prevent duplicate register numbers for the same student account (case-insensitive)
create unique index if not exists idx_students_user_register_number
  on public.students (user_id, lower(register_number));

-- Grant table privileges to authenticated users (RLS enforces per-row access)
grant select, insert, update, delete on table public.students to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Enable Row Level Security (RLS) & Policies
-- -----------------------------------------------------------------------------
alter table public.students enable row level security;

-- Drop existing policies so this script can be re-run safely
drop policy if exists "Students can view their own records" on public.students;
drop policy if exists "Students can insert their own records" on public.students;
drop policy if exists "Students can update their own records" on public.students;
drop policy if exists "Students can delete their own records" on public.students;

-- READ: Students can only view rows where user_id matches their Auth UID
create policy "Students can view their own records"
  on public.students
  for select
  to authenticated
  using (auth.uid() = user_id);

-- CREATE: Students can only insert rows assigned to their own Auth UID
create policy "Students can insert their own records"
  on public.students
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- UPDATE: Students can only update their own rows (and cannot reassign user_id)
create policy "Students can update their own records"
  on public.students
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- DELETE: Students can only delete their own rows
create policy "Students can delete their own records"
  on public.students
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- -----------------------------------------------------------------------------
-- 3. Auto-update updated_at timestamp
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at
  before update on public.students
  for each row
  execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 4. Auto-create initial student profile on Auth sign-up
-- -----------------------------------------------------------------------------
-- This ensures that even when "Confirm email" is enabled in Supabase Auth
-- (meaning the user has no active session right after sign-up), their initial
-- student record is securely populated from registration metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_register_number text;
  v_department text;
  v_year_of_study text;
begin
  v_full_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_register_number := coalesce(nullif(trim(new.raw_user_meta_data ->> 'register_number'), ''), 'PENDING-' || substr(new.id::text, 1, 8));
  v_department := nullif(trim(new.raw_user_meta_data ->> 'department'), '');
  v_year_of_study := nullif(trim(new.raw_user_meta_data ->> 'year_of_study'), '');

  insert into public.students (
    user_id,
    full_name,
    register_number,
    email,
    department,
    year_of_study
  )
  values (
    new.id,
    v_full_name,
    v_register_number,
    coalesce(new.email, ''),
    v_department,
    v_year_of_study
  )
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
