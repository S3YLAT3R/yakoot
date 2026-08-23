-- 0003_clients.sql
-- The first client-scoped table. Its policies are the template every later
-- client-scoped table follows: read for any member, write for delivery roles,
-- destroy for owner/admin only.

create type public.client_status as enum ('prospect', 'active', 'paused', 'offboarded');

create table public.clients (
  id                      uuid                 primary key default gen_random_uuid(),
  org_id                  uuid                 not null references public.organisations (id) on delete cascade,

  legal_name              text                 not null check (length(trim(legal_name)) > 0),
  trading_name            text,
  -- New Zealand Business Number: exactly 13 digits when supplied.
  nzbn                    text                 check (nzbn is null or nzbn ~ '^[0-9]{13}$'),
  primary_domain          text                 not null check (
                            primary_domain = lower(primary_domain)
                            and primary_domain !~ '^https?://'
                            and primary_domain ~ '^[a-z0-9.-]+\.[a-z]{2,}$'
                          ),

  services                jsonb                not null default '[]'::jsonb,
  locations               jsonb                not null default '[]'::jsonb,
  target_customer         text,

  avg_deal_value_nzd      numeric(12, 2)       check (avg_deal_value_nzd is null or avg_deal_value_nzd >= 0),
  sales_cycle_days        integer              check (sales_cycle_days is null or sales_cycle_days >= 0),

  -- Two distinct named approvers. The approval gates in later milestones record
  -- an approver by name; these are where those names come from.
  content_approver_name   text,
  content_approver_email  text,
  tracking_approver_name  text,
  tracking_approver_email text,

  -- Day of month the monthly report is cut. Capped at 28 so every month has one.
  reporting_day           integer              not null default 1 check (reporting_day between 1 and 28),
  status                  public.client_status not null default 'prospect',
  discovery               jsonb                not null default '{}'::jsonb,

  created_at              timestamptz          not null default now(),
  updated_at              timestamptz          not null default now(),

  unique (org_id, primary_domain)
);

create index clients_org_id_idx        on public.clients (org_id);
create index clients_org_status_idx    on public.clients (org_id, status);

create trigger clients_set_updated_at
  before update on public.clients
  for each row execute function app.set_updated_at();

comment on column public.clients.primary_domain is
  'Bare lowercase hostname, no scheme. The crawler builds its own URLs from this.';

grant select, insert, update, delete on public.clients to authenticated;

alter table public.clients enable row level security;

-- Read: any member of the owning org, including client_viewer.
create policy clients_select_member on public.clients
  for select to authenticated
  using (app.is_member_of(org_id));

-- Write: delivery roles only. USING and WITH CHECK are both org-scoped so a row
-- can neither be reached from another tenant nor be moved into one.
create policy clients_insert_delivery on public.clients
  for insert to authenticated
  with check (app.has_org_role(org_id, array['owner', 'admin', 'analyst']::public.membership_role[]));

create policy clients_update_delivery on public.clients
  for update to authenticated
  using (app.has_org_role(org_id, array['owner', 'admin', 'analyst']::public.membership_role[]))
  with check (app.has_org_role(org_id, array['owner', 'admin', 'analyst']::public.membership_role[]));

create policy clients_delete_admin on public.clients
  for delete to authenticated
  using (app.has_org_role(org_id, array['owner', 'admin']::public.membership_role[]));
