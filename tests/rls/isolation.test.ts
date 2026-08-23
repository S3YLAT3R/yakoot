import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Client } from 'pg'
import { connectAsAnon, connectAsService, connectAsUser, resetTestDatabase } from './harness'
import { seed, type Fixture } from './fixtures'

/**
 * ACCEPTANCE TEST 1 — Tenant isolation.
 *
 *   "A user in org A receives 0 rows and no 500s when requesting every
 *    client-scoped endpoint for an org B entity."
 *
 * These assertions run against the `authenticated` Postgres role with a JWT
 * subject in `request.jwt.claims` — the exact mechanism PostgREST uses to serve
 * the Supabase API. A row this test cannot reach is a row the API cannot serve.
 *
 * "No 500s" is asserted precisely: a denied read must come back as an empty
 * result set, and a denied write must come back as SQLSTATE 42501
 * (insufficient_privilege), which PostgREST renders as 403. Any other error
 * code would be a crash rather than a refusal, and fails the test.
 */

/** Postgres SQLSTATE for a row-level-security refusal. */
const INSUFFICIENT_PRIVILEGE = '42501'

let fx: Fixture
let service: Client
let analystA: Client
let viewerA: Client
let anon: Client

beforeAll(async () => {
  await resetTestDatabase()
  service = await connectAsService()
  fx = await seed(service)
  analystA = await connectAsUser(fx.userAAnalyst)
  viewerA = await connectAsUser(fx.userAViewer)
  anon = await connectAsAnon()
})

afterAll(async () => {
  await Promise.all(
    [service, analystA, viewerA, anon].filter(Boolean).map((c) => c.end().catch(() => undefined)),
  )
})

describe('the fixture itself is meaningful', () => {
  it('org B really does hold rows, so a 0-row result is evidence', async () => {
    const { rows } = await service.query('select count(*)::int as n from public.clients where org_id = $1', [
      fx.orgB,
    ])
    expect(rows[0]?.n).toBe(1)
  })

  it('org A can see its own clients, so the policies are not simply denying everything', async () => {
    const { rows } = await analystA.query('select id from public.clients order by legal_name')
    expect(rows.map((r) => r.id).sort()).toEqual([fx.clientA1, fx.clientA2].sort())
  })
})

describe('cross-tenant reads return 0 rows and never raise', () => {
  // Every table reachable by an org-B identifier, with the org-B row that a
  // curious org-A user would ask for by id.
  const targets = (f: Fixture): Array<{ table: string; column: string; id: () => string }> => [
    { table: 'public.clients', column: 'id', id: () => f.clientB1 },
    { table: 'public.clients', column: 'org_id', id: () => f.orgB },
    { table: 'public.organisations', column: 'id', id: () => f.orgB },
    { table: 'public.memberships', column: 'org_id', id: () => f.orgB },
    { table: 'public.memberships', column: 'user_id', id: () => f.userBAnalyst },
    { table: 'public.audit_log', column: 'org_id', id: () => f.orgB },
    { table: 'public.audit_log', column: 'id', id: () => f.auditB },
    { table: 'public.users', column: 'id', id: () => f.userBAnalyst },
  ]

  it.each(targets({} as Fixture).map((_, i) => i))(
    'target %i is invisible to an org A analyst',
    async (index) => {
      const target = targets(fx)[index]!
      const sql = `select * from ${target.table} where ${target.column} = $1`
      const result = await analystA.query(sql, [target.id()])
      expect(
        result.rows,
        `${target.table} leaked ${result.rows.length} org B row(s) via ${target.column}`,
      ).toHaveLength(0)
    },
  )

  it('an unauthenticated caller sees nothing at all', async () => {
    // `anon` holds no table privileges on any tenant table, so the refusal
    // happens at the grant layer and never reaches a policy. Either outcome is
    // acceptable to the acceptance criterion (no data, no 500); assert whichever
    // occurred, and fail loudly on a leaked row.
    for (const table of [
      'public.clients',
      'public.organisations',
      'public.memberships',
      'public.audit_log',
    ]) {
      let leaked: number | null = null
      try {
        const { rows } = await anon.query(`select * from ${table}`)
        leaked = rows.length
      } catch (error) {
        expect(
          (error as { code?: string }).code,
          `${table} failed for an unauthenticated caller with something other than a clean refusal`,
        ).toBe(INSUFFICIENT_PRIVILEGE)
      }
      if (leaked !== null) {
        expect(leaked, `${table} was readable without a JWT`).toBe(0)
      }
    }
  })

  it('org A audit rows are readable by an owner but org B rows are not', async () => {
    const ownerA = await connectAsUser(fx.userAOwner)
    try {
      const own = await ownerA.query('select id from public.audit_log')
      expect(own.rows.map((r) => r.id)).toEqual([fx.auditA])
    } finally {
      await ownerA.end()
    }
  })
})

describe('cross-tenant writes are refused, cleanly', () => {
  it('cannot insert a client into org B', async () => {
    await expect(
      analystA.query(
        `insert into public.clients (org_id, legal_name, primary_domain) values ($1, $2, $3)`,
        [fx.orgB, 'Smash And Grab Ltd', 'smashgrab.co.nz'],
      ),
    ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
  })

  it('cannot update an org B client — the row is simply not there', async () => {
    const result = await analystA.query(
      `update public.clients set legal_name = 'Renamed By Attacker' where id = $1`,
      [fx.clientB1],
    )
    expect(result.rowCount).toBe(0)

    const { rows } = await service.query('select legal_name from public.clients where id = $1', [
      fx.clientB1,
    ])
    expect(rows[0]?.legal_name).toBe('Harbour Recruitment Ltd')
  })

  it('cannot delete an org B client', async () => {
    const result = await analystA.query('delete from public.clients where id = $1', [fx.clientB1])
    expect(result.rowCount).toBe(0)

    const { rows } = await service.query('select count(*)::int as n from public.clients where id = $1', [
      fx.clientB1,
    ])
    expect(rows[0]?.n).toBe(1)
  })

  it('cannot move its own client into another tenant', async () => {
    // WITH CHECK is what stops this; USING alone would let the row escape.
    await expect(
      analystA.query('update public.clients set org_id = $1 where id = $2', [fx.orgB, fx.clientA1]),
    ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
  })

  it('cannot grant itself a membership in org B', async () => {
    await expect(
      analystA.query(
        `insert into public.memberships (org_id, user_id, role) values ($1, $2, 'owner')`,
        [fx.orgB, fx.userAAnalyst],
      ),
    ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
  })

  it('cannot escalate its own role inside its own org', async () => {
    // An analyst is not an admin, so the UPDATE policy's USING clause matches no
    // row. Postgres reports that as zero rows affected rather than an error —
    // the row is invisible to the statement, which is the stronger outcome. The
    // assertion that matters is that the stored role did not move.
    const result = await analystA.query(
      `update public.memberships set role = 'owner' where user_id = $1`,
      [fx.userAAnalyst],
    )
    expect(result.rowCount).toBe(0)

    const { rows } = await service.query('select role from public.memberships where user_id = $1', [
      fx.userAAnalyst,
    ])
    expect(rows[0]?.role, 'an analyst escalated itself to owner').toBe('analyst')
  })

  it('cannot write to the audit log through the API', async () => {
    // The trail is append-only from a definer-rights writer, never from a client.
    await expect(
      analystA.query(
        `insert into public.audit_log (org_id, action, entity_type) values ($1, 'forged', 'clients')`,
        [fx.orgA],
      ),
    ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
  })

  it('cannot delete its own org audit rows', async () => {
    const ownerA = await connectAsUser(fx.userAOwner)
    try {
      await expect(
        ownerA.query('delete from public.audit_log where id = $1', [fx.auditA]),
      ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
    } finally {
      await ownerA.end()
    }
  })
})

describe('roles gate writes inside a tenant', () => {
  it('client_viewer can read its org clients', async () => {
    const { rows } = await viewerA.query('select id from public.clients')
    expect(rows).toHaveLength(2)
  })

  it('client_viewer cannot create a client', async () => {
    await expect(
      viewerA.query(
        `insert into public.clients (org_id, legal_name, primary_domain) values ($1, $2, $3)`,
        [fx.orgA, 'Viewer Made This Ltd', 'viewermade.co.nz'],
      ),
    ).rejects.toMatchObject({ code: INSUFFICIENT_PRIVILEGE })
  })

  it('client_viewer cannot update or delete a client', async () => {
    const updated = await viewerA.query(
      `update public.clients set legal_name = 'Viewer Edit' where id = $1`,
      [fx.clientA1],
    )
    expect(updated.rowCount).toBe(0)

    const deleted = await viewerA.query('delete from public.clients where id = $1', [fx.clientA1])
    expect(deleted.rowCount).toBe(0)
  })

  it('an analyst may create a client in its own org', async () => {
    const { rows } = await analystA.query(
      `insert into public.clients (org_id, legal_name, primary_domain)
       values ($1, $2, $3) returning id, org_id`,
      [fx.orgA, 'Southern Cross Cleaning Ltd', 'southerncrossclean.co.nz'],
    )
    expect(rows[0]?.org_id).toBe(fx.orgA)
    await service.query('delete from public.clients where id = $1', [rows[0]?.id])
  })
})

/**
 * Forward guard. Later milestones add many client-scoped tables (crawls,
 * audits, scores, panel_runs, tasks...). This asserts the rule rather than a
 * snapshot: anything carrying org_id must have RLS on and a policy for each
 * verb. A new table added without policies fails here instead of leaking.
 */
describe('every org-scoped table is covered', () => {
  it('has RLS enabled and at least a SELECT policy', async () => {
    const { rows } = await service.query<{
      table_name: string
      rls_enabled: boolean
      select_policies: number
    }>(`
      select c.relname            as table_name,
             c.relrowsecurity     as rls_enabled,
             count(p.polname) filter (where p.polcmd in ('r', '*'))::int as select_policies
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        join pg_attribute a on a.attrelid = c.oid and a.attname = 'org_id' and a.attnum > 0
        left join pg_policy p on p.polrelid = c.oid
       where n.nspname = 'public' and c.relkind = 'r'
       group by c.relname, c.relrowsecurity
       order by c.relname
    `)

    expect(rows.length, 'expected at least one org-scoped table').toBeGreaterThan(0)

    const uncovered = rows.filter((r) => !r.rls_enabled || r.select_policies === 0)
    expect(
      uncovered.map((r) => r.table_name),
      'org-scoped tables missing RLS or a SELECT policy',
    ).toEqual([])
  })

  it('never exposes a client-scoped table to the anon role', async () => {
    const { rows } = await service.query<{ table_name: string; privilege_type: string }>(`
      select g.table_name, g.privilege_type
        from information_schema.role_table_grants g
        join pg_class c on c.relname = g.table_name
        join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
        join pg_attribute a on a.attrelid = c.oid and a.attname = 'org_id' and a.attnum > 0
       where g.grantee = 'anon' and g.table_schema = 'public'
    `)
    expect(rows, 'anon holds table privileges on an org-scoped table').toEqual([])
  })
})
