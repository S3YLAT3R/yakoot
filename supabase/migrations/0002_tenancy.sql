-- 0002_tenancy.sql
-- Organisations, user profiles, memberships and the audit log.
--
-- TENANCY MODEL
-- Every client-scoped table carries `org_id` and delegates its policies to
-- app.is_member_of() / app.has_org_role(). Those two functions are the single
-- place tenancy is decided; a new table gets isolation by calling them rather
-- than by re-deriving the rule.

create type public.membership_role as enum ('owner', 'admin', 'analyst', 'client_viewer');

comment on type public.membership_role is
  'owner/admin manage the org; analyst does delivery work; client_viewer is read-only.';

-- ---------------------------------------------------------------- organisations
create table public.organisations (
  id                   uuid        primary key default gen_random_uuid(),
  name                 text        not null check (length(trim(name)) > 0),
  is_agency            boolean     not null default false,
  white_label_settings jsonb       not null default '{}'::jsonb,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create trigger organisations_set_updated_at
  before update on public.organisations
  for each row execute function app.set_updated_at();

-- ------------------------------------------------------------------------ users
-- Profile rows mirroring auth.users. Supabase owns authentication; this table
-- owns everything the product needs to *display* about a person.
create table public.users (
  id         uuid        primary key references auth.users (id) on delete cascade,
  email      text        not null,
  full_name  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger users_set_updated_at
  before update on public.users
  for each row execute function app.set_updated_at();

-- ------------------------------------------------------------------ memberships
create table public.memberships (
  id         uuid                   primary key default gen_random_uuid(),
  org_id     uuid                   not null references public.organisations (id) on delete cascade,
  user_id    uuid                   not null references public.users (id) on delete cascade,
  role       public.membership_role not null,
  created_at timestamptz            not null default now(),
  updated_at timestamptz            not null default now(),
  unique (org_id, user_id)
);

create index memberships_user_id_idx on public.memberships (user_id);
create index memberships_org_id_idx  on public.memberships (org_id);

create trigger memberships_set_updated_at
  before update on public.memberships
  for each row execute function app.set_updated_at();

-- ------------------------------------------------------- tenancy helper functions
-- SECURITY DEFINER is load-bearing, not incidental. The policy on `memberships`
-- itself needs to read `memberships`; without a definer-rights function that
-- recurses infinitely. Defining these after the table (and before any policy)
-- keeps the dependency order valid.
--
-- `search_path` is pinned so a caller cannot shadow `public.memberships` with a
-- temp table and vote themselves into an org.
create or replace function app.is_member_of(p_org_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.memberships m
    where m.org_id = p_org_id
      and m.user_id = auth.uid()
  );
$$;

comment on function app.is_member_of(uuid) is
  'True when the current JWT subject holds any membership in the given org.';

create or replace function app.has_org_role(p_org_id uuid, p_roles public.membership_role[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.memberships m
    where m.org_id = p_org_id
      and m.user_id = auth.uid()
      and m.role = any (p_roles)
  );
$$;

comment on function app.has_org_role(uuid, public.membership_role[]) is
  'True when the current JWT subject holds one of the given roles in the org.';

-- True when the current user shares at least one org with the target user.
-- Used so colleagues can see each other without exposing the whole user table.
create or replace function app.shares_org_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.memberships mine
    join public.memberships theirs on theirs.org_id = mine.org_id
    where mine.user_id = auth.uid()
      and theirs.user_id = p_user_id
  );
$$;

revoke all on function app.is_member_of(uuid)                                from public;
revoke all on function app.has_org_role(uuid, public.membership_role[])      from public;
revoke all on function app.shares_org_with(uuid)                             from public;
grant execute on function app.is_member_of(uuid)                             to authenticated;
grant execute on function app.has_org_role(uuid, public.membership_role[])   to authenticated;
grant execute on function app.shares_org_with(uuid)                          to authenticated;

-- -------------------------------------------------------------------- audit_log
-- Append-only. Deliberately has no `updated_at`: an audit row that can be
-- updated is not an audit row. There is no UPDATE or DELETE policy, so those
-- verbs are denied to `authenticated` no matter what the API asks for.
create table public.audit_log (
  id            uuid        primary key default gen_random_uuid(),
  org_id        uuid        not null references public.organisations (id) on delete cascade,
  actor_user_id uuid        references public.users (id) on delete set null,
  action        text        not null,
  entity_type   text        not null,
  entity_id     uuid,
  before        jsonb,
  after         jsonb,
  ip            inet,
  created_at    timestamptz not null default now()
);

create index audit_log_org_created_idx on public.audit_log (org_id, created_at desc);
create index audit_log_entity_idx      on public.audit_log (entity_type, entity_id);

-- ----------------------------------------------------------------------- grants
-- RLS is only reached once table privileges allow the statement at all. These
-- grants are the outer gate; the policies below are the inner one.
grant usage on schema public to anon, authenticated;

grant select, update         on public.organisations to authenticated;
grant select, update         on public.users         to authenticated;
grant select, insert, update, delete on public.memberships to authenticated;
grant select                 on public.audit_log     to authenticated;

-- ------------------------------------------------------------------------- RLS
alter table public.organisations enable row level security;
alter table public.users         enable row level security;
alter table public.memberships   enable row level security;
alter table public.audit_log     enable row level security;

-- organisations: visible to members; renamed only by owner/admin. There is no
-- INSERT policy — orgs are created by a definer-rights signup path, never by a
-- client asserting its own tenancy.
create policy organisations_select_member on public.organisations
  for select to authenticated
  using (app.is_member_of(id));

create policy organisations_update_admin on public.organisations
  for update to authenticated
  using (app.has_org_role(id, array['owner', 'admin']::public.membership_role[]))
  with check (app.has_org_role(id, array['owner', 'admin']::public.membership_role[]));

-- users: yourself, plus colleagues you actually share an org with.
create policy users_select_self_or_colleague on public.users
  for select to authenticated
  using (id = auth.uid() or app.shares_org_with(id));

create policy users_update_self on public.users
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- memberships: readable by co-members, writable only by owner/admin of that org.
create policy memberships_select_member on public.memberships
  for select to authenticated
  using (app.is_member_of(org_id));

create policy memberships_insert_admin on public.memberships
  for insert to authenticated
  with check (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]));

create policy memberships_update_admin on public.memberships
  for update to authenticated
  using (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]))
  with check (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]));

create policy memberships_delete_admin on public.memberships
  for delete to authenticated
  using (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]));

-- audit_log: owner/admin may read their own org's trail. Nobody may write it
-- through the API; inserts come from the definer-rights writer added in M8.
create policy audit_log_select_admin on public.audit_log
  for select to authenticated
  using (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]));
