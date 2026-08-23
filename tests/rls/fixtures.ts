import type { Client } from 'pg'

/**
 * Two unrelated agencies with overlapping shapes. Org B exists purely so that
 * every assertion about org A has something real to fail against — an isolation
 * test against an empty neighbour proves nothing.
 */
export interface Fixture {
  orgA: string
  orgB: string
  /** owner in org A */
  userAOwner: string
  /** analyst in org A — the primary subject of the isolation assertions */
  userAAnalyst: string
  /** client_viewer in org A — read-only, used for the privilege assertions */
  userAViewer: string
  /** analyst in org B */
  userBAnalyst: string
  clientA1: string
  clientA2: string
  clientB1: string
  auditA: string
  auditB: string
}

export async function seed(db: Client): Promise<Fixture> {
  const orgA = await insertOrg(db, 'Orange Path Marketing', true)
  const orgB = await insertOrg(db, 'Blue Harbour Digital', true)

  const userAOwner = await insertUser(db, 'owner@orangepath.example', 'Ana Owner')
  const userAAnalyst = await insertUser(db, 'analyst@orangepath.example', 'Alex Analyst')
  const userAViewer = await insertUser(db, 'viewer@orangepath.example', 'Vic Viewer')
  const userBAnalyst = await insertUser(db, 'analyst@blueharbour.example', 'Bo Analyst')

  await insertMembership(db, orgA, userAOwner, 'owner')
  await insertMembership(db, orgA, userAAnalyst, 'analyst')
  await insertMembership(db, orgA, userAViewer, 'client_viewer')
  await insertMembership(db, orgB, userBAnalyst, 'analyst')

  const clientA1 = await insertClient(db, orgA, 'Northline Commercial Ltd', 'northline.co.nz')
  const clientA2 = await insertClient(db, orgA, 'Kauri Managed IT Ltd', 'kauriit.co.nz')
  const clientB1 = await insertClient(db, orgB, 'Harbour Recruitment Ltd', 'harbourrecruit.co.nz')

  const auditA = await insertAudit(db, orgA, userAOwner, 'client.created', clientA1)
  const auditB = await insertAudit(db, orgB, userBAnalyst, 'client.created', clientB1)

  return {
    orgA,
    orgB,
    userAOwner,
    userAAnalyst,
    userAViewer,
    userBAnalyst,
    clientA1,
    clientA2,
    clientB1,
    auditA,
    auditB,
  }
}

async function insertOrg(db: Client, name: string, isAgency: boolean): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into public.organisations (name, is_agency) values ($1, $2) returning id`,
    [name, isAgency],
  )
  return requireId(rows[0])
}

async function insertUser(db: Client, email: string, fullName: string): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into auth.users (email) values ($1) returning id`,
    [email],
  )
  const id = requireId(rows[0])
  await db.query(`insert into public.users (id, email, full_name) values ($1, $2, $3)`, [
    id,
    email,
    fullName,
  ])
  return id
}

async function insertMembership(
  db: Client,
  orgId: string,
  userId: string,
  role: string,
): Promise<void> {
  await db.query(
    `insert into public.memberships (org_id, user_id, role) values ($1, $2, $3::public.membership_role)`,
    [orgId, userId, role],
  )
}

async function insertClient(
  db: Client,
  orgId: string,
  legalName: string,
  domain: string,
): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into public.clients (org_id, legal_name, primary_domain, status)
     values ($1, $2, $3, 'active') returning id`,
    [orgId, legalName, domain],
  )
  return requireId(rows[0])
}

async function insertAudit(
  db: Client,
  orgId: string,
  actor: string,
  action: string,
  entityId: string,
): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into public.audit_log (org_id, actor_user_id, action, entity_type, entity_id, before, after, ip)
     values ($1, $2, $3, 'clients', $4, null, '{"seeded": true}'::jsonb, '203.0.113.10')
     returning id`,
    [orgId, actor, action, entityId],
  )
  return requireId(rows[0])
}

function requireId(row: { id: string } | undefined): string {
  if (!row) throw new Error('Expected an inserted row to be returned')
  return row.id
}
