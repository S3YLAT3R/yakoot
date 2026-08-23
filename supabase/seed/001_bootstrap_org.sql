-- 001_bootstrap_org.sql
-- One-off bootstrap: creates your agency organisation, links your login to it as
-- owner, and adds two demo clients so the /clients page has something to show.
--
-- RUN THIS AFTER:
--   1. Applying supabase/migrations/0001, 0002, 0003 in order.
--   2. Creating your login — Supabase Dashboard -> Authentication -> Users ->
--      "Add user" (email + password, tick "Auto Confirm User"). You can also just
--      sign up through the deployed app once; either way an auth.users row must
--      exist before this script can find it.
--
-- DO NOT run supabase/local/00_auth_shim.sql against Supabase. That file exists
-- only so the test suite can run on a bare Postgres; Supabase provides the real
-- auth schema itself, and applying the shim would try to redefine it.
--
-- Safe to re-run: it reuses an existing org rather than creating duplicates.

do $$
declare
  -- ----------------------------------------------------------------- EDIT THESE
  v_email    text := 'you@example.com';
  v_fullname text := 'Your Name';
  v_orgname  text := 'Your Agency Name';
  -- ---------------------------------------------------------------------------
  v_user_id  uuid;
  v_org_id   uuid;
  v_created  boolean := false;
begin
  select id into v_user_id
    from auth.users
   where lower(email) = lower(v_email);

  if v_user_id is null then
    raise exception
      'No auth user found for %. Create the login first: Authentication -> Users -> Add user.',
      v_email;
  end if;

  -- Profile row mirroring auth.users. Supabase owns authentication; this table
  -- owns what the product displays about a person.
  insert into public.users (id, email, full_name)
  values (v_user_id, v_email, v_fullname)
  on conflict (id) do update
    set email     = excluded.email,
        full_name = coalesce(excluded.full_name, public.users.full_name);

  -- Reuse an org this user already belongs to, so re-running is harmless.
  select m.org_id into v_org_id
    from public.memberships m
   where m.user_id = v_user_id
   order by m.created_at
   limit 1;

  if v_org_id is null then
    insert into public.organisations (name, is_agency)
    values (v_orgname, true)
    returning id into v_org_id;
    v_created := true;

    -- 'owner' is the only role that can manage memberships and read the audit
    -- log. There is deliberately no self-serve org creation through the API,
    -- which is why this bootstrap exists at all (see DECISIONS.md, D-009).
    insert into public.memberships (org_id, user_id, role)
    values (v_org_id, v_user_id, 'owner');
  end if;

  -- Demo clients so /clients is not empty on first sign-in. Delete them once you
  -- have real ones. primary_domain must be a bare lowercase hostname: the column
  -- has a check constraint rejecting schemes and uppercase.
  insert into public.clients
    (org_id, legal_name, trading_name, primary_domain, status, reporting_day, services, locations)
  values
    (v_org_id, 'Northline Commercial Ltd', 'Northline', 'northline.co.nz',
     'active', 7, '["commercial building"]'::jsonb, '["Auckland"]'::jsonb),
    (v_org_id, 'Kauri Managed IT Ltd', 'Kauri IT', 'kauriit.co.nz',
     'prospect', 7, '["managed IT"]'::jsonb, '["Auckland"]'::jsonb)
  on conflict (org_id, primary_domain) do nothing;

  if v_created then
    raise notice 'Created org % and made % its owner.', v_org_id, v_email;
  else
    raise notice 'Reused existing org % for %.', v_org_id, v_email;
  end if;
end $$;
