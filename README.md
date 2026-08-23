# AI Search Visibility

A single-operator SaaS platform for delivering evidence-led search and
AI-visibility engagements to New Zealand service businesses.

The platform ingests a prospect's public website and produces a defensible audit
and a 0–100 prioritisation score. Once a client signs, it ingests read-only
GA4, Google Search Console and HubSpot data, measures how often AI assistants
mention and cite the client across a frozen set of buyer questions, captures a
baseline, generates a prioritised 90-day plan, drafts content and developer
tickets for human approval, and produces a monthly client report.

It never publishes anything, never changes a client's tracking configuration,
and never promises an outcome.

## Product rules that are enforced in code

These are constraints, not copy in a template:

| Rule | Where it lives |
|---|---|
| Tenant isolation | Postgres RLS · `supabase/migrations/0002_tenancy.sql` · proved by `tests/rls/isolation.test.ts` |
| Append-only audit trail | `audit_log` has no UPDATE/DELETE policy and no client INSERT path |
| Read-only integrations | Startup scope allowlist (Milestone 5) |
| No guarantees anywhere | `assertClaimSafe()` (Milestone 3) |
| No publish capability | Modelled by never building a CMS write path |
| Provenance on every number | Non-optional on the metric type (Milestone 5) |

## Stack

Next.js 15 (App Router, TypeScript strict) · Supabase Postgres + Auth + Storage
· Tailwind + shadcn/ui · Trigger.dev v3 for background jobs · Zod at every
boundary · Vitest and Playwright for tests. Node 22, pnpm.

## Getting started

```bash
pnpm install
cp .env.example .env.local   # fill in your Supabase project details
pnpm dev
```

## Tests

The row-level-security suite runs against a real Postgres — RLS cannot be
meaningfully mocked. It applies the same migrations that ship to Supabase, then
connects as the `authenticated` role with a JWT subject in
`request.jwt.claims`, which is how PostgREST serves the Supabase API.

```bash
./scripts/start-test-db.sh   # local throwaway cluster
pnpm test:rls                # tenant-isolation acceptance test
pnpm test                    # everything
pnpm typecheck
```

CI can skip the start script and point `PGHOST` / `PGPORT` / `PGUSER` at a
service container instead. See `.env.example`.

## Layout

```
app/                    Next.js App Router pages and route handlers
lib/supabase/           Per-request Supabase clients (server, browser, middleware)
lib/auth/               Session and membership resolution
lib/types/database.ts   Database types (regenerate with `supabase gen types`)
supabase/migrations/    Migrations, applied in filename order
supabase/seed/          One-off bootstrap SQL (org + owner + demo clients)
supabase/local/         Local-only Supabase auth shim for the test harness
tests/rls/              Row-level-security acceptance tests
scripts/                Developer scripts
DECISIONS.md            Why the code looks the way it does — read this first
```

## Build order

Milestone 0 (skeleton) is complete: auth, organisations, memberships, RLS, the
tenant-isolation test, and a page that lists clients. See `DECISIONS.md` for the
record of choices and `supabase/migrations/` for the schema so far.
