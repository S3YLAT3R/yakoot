import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from 'pg'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', '..')

/**
 * Connection settings for a Postgres the harness may freely drop and recreate.
 *
 * Discrete fields rather than a URL: the local harness connects over a unix
 * socket (`host=/tmp`), which is not expressible as a WHATWG URL, while CI
 * connects over TCP. Both are just field values here.
 */
const BASE_CONNECTION = {
  host: process.env.PGHOST ?? '/tmp',
  port: Number(process.env.PGPORT ?? 5432),
  user: process.env.PGUSER ?? 'postgres',
  ...(process.env.PGPASSWORD ? { password: process.env.PGPASSWORD } : {}),
} as const

/** The maintenance database used only to CREATE/DROP the test database. */
const ADMIN_DB = process.env.PGADMINDATABASE ?? 'postgres'

const TEST_DB = process.env.TEST_DATABASE_NAME ?? 'yakoot_rls_test'

function adminConfig() {
  return { ...BASE_CONNECTION, database: ADMIN_DB }
}

function testConfig() {
  return { ...BASE_CONNECTION, database: TEST_DB }
}

/** The migrations that ship to Supabase, in filename order. */
export function migrationFiles(): string[] {
  const dir = path.join(ROOT, 'supabase', 'migrations')
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => path.join(dir, f))
}

/**
 * Drop and rebuild the test database, then apply the Supabase auth shim
 * followed by every migration.
 *
 * The shim is applied first and separately: it stands in for the `auth` schema
 * and the anon/authenticated/service_role roles that a real Supabase project
 * provides. Everything after it is production SQL, applied unmodified — that is
 * what makes this test evidence about the deployed system rather than about a
 * bespoke test schema.
 */
export async function resetTestDatabase(): Promise<void> {
  const admin = new Client(adminConfig())
  await admin.connect()
  try {
    await admin.query(
      `select pg_terminate_backend(pid)
         from pg_stat_activity
        where datname = $1 and pid <> pg_backend_pid()`,
      [TEST_DB],
    )
    await admin.query(`drop database if exists ${quoteIdent(TEST_DB)}`)
    await admin.query(`create database ${quoteIdent(TEST_DB)}`)
  } finally {
    await admin.end()
  }

  const db = new Client(testConfig())
  await db.connect()
  try {
    const shim = path.join(ROOT, 'supabase', 'local', '00_auth_shim.sql')
    await db.query(readFileSync(shim, 'utf8'))
    for (const file of migrationFiles()) {
      await db.query(readFileSync(file, 'utf8'))
    }
  } finally {
    await db.end()
  }
}

function quoteIdent(name: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
    throw new Error(`Refusing to use unsafe database identifier: ${name}`)
  }
  return `"${name}"`
}

/**
 * A connection that behaves the way PostgREST behaves for a signed-in user:
 * the `authenticated` role, with the JWT subject in `request.jwt.claims`.
 *
 * Anything this connection cannot see is genuinely invisible to that user
 * through the API, because this is the same mechanism the API uses.
 */
export async function connectAsUser(userId: string): Promise<Client> {
  const db = new Client(testConfig())
  await db.connect()
  // set_config before SET ROLE: the GUC is set while still privileged.
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [
    JSON.stringify({ sub: userId, role: 'authenticated' }),
  ])
  await db.query('set role authenticated')
  return db
}

/** A connection with no JWT at all — an unauthenticated API caller. */
export async function connectAsAnon(): Promise<Client> {
  const db = new Client(testConfig())
  await db.connect()
  await db.query(`select set_config('request.jwt.claims', '', false)`)
  await db.query('set role anon')
  return db
}

/** Superuser connection used only to seed fixtures. Bypasses RLS by design. */
export async function connectAsService(): Promise<Client> {
  const db = new Client(testConfig())
  await db.connect()
  return db
}
