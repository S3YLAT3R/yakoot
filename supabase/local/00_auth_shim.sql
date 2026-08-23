-- 00_auth_shim.sql
-- LOCAL TEST HARNESS ONLY. Never applied to a Supabase project.
--
-- Supabase ships an `auth` schema, the `anon` / `authenticated` / `service_role`
-- roles, and auth.uid(). A bare Postgres does not. This file recreates just
-- enough of that surface for the migrations in supabase/migrations/ to run
-- unmodified, so the SQL under test is the same SQL that ships.

create extension if not exists pgcrypto;

create schema if not exists auth;

create table if not exists auth.users (
  id         uuid primary key default gen_random_uuid(),
  email      text unique,
  created_at timestamptz not null default now()
);

-- Mirrors Supabase's implementation: the subject claim of the request JWT,
-- which PostgREST sets as the `request.jwt.claims` GUC per request.
-- The nullif() guards the unset case; '' would raise on the ::jsonb cast.
create or replace function auth.uid()
returns uuid
language sql
stable
as $$
  select nullif(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub',
    ''
  )::uuid;
$$;

create or replace function auth.jwt()
returns jsonb
language sql
stable
as $$
  select coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb,
    '{}'::jsonb
  );
$$;

create or replace function auth.role()
returns text
language sql
stable
as $$
  select nullif(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
    ''
  )::text;
$$;

do $$
begin
  create role anon nologin noinherit;
exception when duplicate_object then null;
end $$;

do $$
begin
  create role authenticated nologin noinherit;
exception when duplicate_object then null;
end $$;

do $$
begin
  create role service_role nologin noinherit bypassrls;
exception when duplicate_object then null;
end $$;

-- Lets the test harness SET ROLE into each of them from the superuser session.
grant anon, authenticated, service_role to current_user;

grant usage on schema auth to anon, authenticated, service_role;
grant select on auth.users to authenticated, service_role;
