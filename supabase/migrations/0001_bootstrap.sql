-- 0001_bootstrap.sql
-- Extensions, the private `app` schema, and shared trigger helpers.
--
-- Everything tenant-related depends on this file. It is intentionally free of
-- business tables so that helper functions can be created before the tables
-- whose policies reference them.

create extension if not exists pgcrypto;

-- `app` holds security helpers. It is never exposed through PostgREST: the
-- Supabase API only serves `public`, so nothing in here is directly callable
-- by a client even though `authenticated` may execute the functions from
-- inside a policy.
create schema if not exists app;

revoke all on schema app from public;
grant usage on schema app to authenticated, service_role;

-- Keeps `updated_at` honest. Attached to every table that carries the column;
-- an application is not trusted to maintain it.
create or replace function app.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function app.set_updated_at() is
  'Trigger function: stamps updated_at on every UPDATE.';
