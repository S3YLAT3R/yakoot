# DECISIONS

Running record of choices made while building AI Search Visibility, with the
reasoning behind each. This is the handover document: a contractor picking the
project up in six months should be able to read this and understand why the code
looks the way it does.

Newest milestone last.

---

## Milestone 0 — Skeleton

### D-001 · Next.js pinned to 15.5.23 although 16.3.2 is current
The brief specifies Next.js 15 under "use exactly this". At the time of building,
npm `latest` for `next` is **16.3.2**. Pinned to the newest 15.x (15.5.23) rather
than following `latest`, on the grounds that the brief's stack table is a
deliberate choice and not a stale default.

Worth revisiting before Milestone 7 (PDF rendering), since that is the milestone
most sensitive to framework behaviour. Upgrading is a `package.json` change plus
a `next lint`/build pass; nothing in this milestone depends on 15-only APIs.

### D-002 · `@supabase/auth-helpers-nextjs` replaced with `@supabase/ssr`
The starting scaffold depended on `@supabase/auth-helpers-nextjs`, which is
deprecated — the package itself now ships a
`warnIfUsingDeprecatedAuthHelpersPackage` export. The supported package is
`@supabase/ssr` (0.12.4), which uses the `getAll`/`setAll` cookie interface;
`get`/`set`/`remove` are deprecated there and slated for removal.

Two details from the 0.12.4 type definitions that are easy to get wrong:

- `setAll(cookiesToSet, headers)` takes a **second argument** carrying
  `Cache-Control: private, no-cache, no-store, must-revalidate, max-age=0` and
  friends. These must be copied onto the response. Skipping them lets a CDN
  cache a response that sets one user's session cookie and serve it to another
  user. Applied in `lib/supabase/middleware.ts`.
- The client uses lazy session initialisation, so the session is not loaded
  until `getUser()` / `getSession()` / `getClaims()` is awaited. The middleware
  must await `getUser()` before returning, or no refresh happens.

### D-003 · The module-level Supabase singleton was deleted
The scaffold's `lib/supabase.ts` created one client at module scope. Under SSR
that object is shared across requests, so one user's session can be served to
another. Replaced with per-request factories in `lib/supabase/server.ts` and
`lib/supabase/client.ts`.

### D-004 · TypeScript 5.9.3, not 7.x; ESLint 9.39.5, not 10.x
npm `latest` is TypeScript **7.0.2** and ESLint **10.9.0**. Both were rejected
for this milestone:

- `eslint-config-next@15.5.23` declares `eslint: "^7.23.0 || ^8.0.0 || ^9.0.0"`,
  so ESLint 10 is outside its supported range.
- TypeScript 7 is a major release that the Next 15 toolchain is not yet tested
  against, and the brief asks for boring over clever.

### D-005 · Tailwind CSS 3.4.19, not 4.x
Tailwind 4 is current (4.3.3) and changes to a CSS-first configuration model.
Stayed on 3.4 to match the Next 15 era and the existing PostCSS setup. shadcn/ui
supports both, so this does not block Milestone 1. Revisit alongside D-001.

### D-006 · RLS tests run against a local Postgres with a Supabase auth shim
The tenant-isolation test needs a real database — RLS cannot be meaningfully
mocked. There is no Supabase project yet, and `supabase.com` is unreachable from
the build environment.

`supabase/local/00_auth_shim.sql` recreates just the surface that a real
Supabase project provides and a bare Postgres does not: the `auth` schema,
`auth.uid()` / `auth.jwt()` / `auth.role()`, and the `anon` / `authenticated` /
`service_role` roles. **The shim is never applied to a Supabase project.**

Everything in `supabase/migrations/` is applied unmodified by the test. That is
what makes the test evidence about the shipped system rather than about a
bespoke test schema. Tests connect as the `authenticated` role with the JWT
subject in `request.jwt.claims`, which is exactly how PostgREST serves the
Supabase API — so a row the test cannot reach is a row the API cannot serve.

Start the database with `scripts/start-test-db.sh`; CI can skip it and point
`PGHOST`/`PGPORT`/`PGUSER` at a service container instead.

### D-007 · Tenancy is decided in two SECURITY DEFINER functions
`app.is_member_of()` and `app.has_org_role()` are the only places tenancy is
decided. New client-scoped tables get isolation by calling them, not by
re-deriving the rule.

`SECURITY DEFINER` is load-bearing rather than incidental: the policy on
`memberships` needs to read `memberships`, and without definer rights that
recurses infinitely. `search_path` is pinned to `public, pg_temp` so a caller
cannot shadow `public.memberships` with a temp table and vote themselves into an
organisation.

### D-008 · `audit_log` is append-only and has no `updated_at`
The brief's general rule is that all tables carry `created_at` and `updated_at`,
but its explicit column list for `audit_log` ends at `created_at`. Followed the
explicit list: an audit row that can be updated is not an audit row. There is no
UPDATE or DELETE policy on the table, so those verbs are denied to
`authenticated` regardless of what the API asks for, and no INSERT policy either
— the trail is written by the definer-rights writer added in Milestone 8, never
by a client. Asserted by two tests.

### D-009 · Organisations cannot be created through the API
`organisations` has no INSERT policy, so `authenticated` cannot create one.
Creating an org means asserting your own tenancy, which is the one thing RLS
cannot check. Deferred to a definer-rights signup path.

**Assumption made without the operator present** (conservative option per the
brief): sign-up does not yet self-serve an organisation. Until that path exists,
orgs and memberships are seeded server-side. This blocks nothing in Milestone 1.

### D-010 · `anon` holds no privileges on any tenant table
Grants are the outer gate and policies the inner one. `anon` gets `usage` on the
schema and nothing else, so an unauthenticated read fails at the grant layer
before reaching a policy. A test asserts that no table carrying `org_id` ever
grants anything to `anon`, so this cannot regress silently.

### D-011 · Database types are hand-written for now
`lib/types/database.ts` mirrors the migrations by hand, in the exact shape
`supabase gen types typescript` emits, because there is no project to generate
from yet. Once one exists, the file is a straight overwrite:

```
pnpm dlx supabase gen types typescript --project-id <id> > lib/types/database.ts
```

### D-012 · The clients query is deliberately unfiltered
`app/clients/page.tsx` selects from `clients` with no `.eq('org_id', ...)`.
Row-level security scopes it. A belt-and-braces filter would obscure the fact
that the database is what enforces isolation, and would rot the first time
somebody forgot it on a new query. The isolation test is what backs this.

---

## Post-merge maintenance

### D-013 · `remotion/` excluded from the root tsconfig
Merging PR #2 (Milestone 0) and PR #1 (an unrelated Remotion explainer video)
into `master` broke `pnpm typecheck`. Neither change is at fault on its own:
Milestone 0 introduced the `typecheck` script with a root `include` of
`**/*.tsx`, and PR #1 added `remotion/`, an independent sub-project with its own
`tsconfig.json` and its own dependency tree installed via npm rather than this
workspace's pnpm. The root glob then tried to check files whose modules were
never installed here, producing 14 errors.

Excluded `remotion` from the root `tsconfig.json` rather than installing its
dependencies into this workspace or widening the root config: it is a separate
project that already carries its own configuration, and the two trees should
stay independent.

### D-014 · Bootstrap org is a checked-in seed script, not a migration
`supabase/seed/001_bootstrap_org.sql` creates the first organisation, links a
login to it as owner, and adds two demo clients. It is deliberately a seed rather
than a migration: it is environment-specific (it needs *your* email), it is not
part of the schema, and it should not run automatically on every deploy.

It looks the user up in `auth.users` by email rather than taking a pasted UUID,
because Supabase Auth owns account creation — a password hash and an identities
row have to exist, which plain SQL cannot correctly fabricate. So the login is
created first (dashboard or app signup), and the seed adopts it.

Re-runnable: it reuses an org the user already belongs to and relies on the
`unique (org_id, primary_domain)` constraint for the demo clients. Verified
against a fresh database — first run seeds, second run is a no-op, and an
unknown email raises a named error rather than failing silently.
