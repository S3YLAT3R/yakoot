import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { MembershipRole } from '@/lib/types/database'

export interface ActiveOrg {
  orgId: string
  orgName: string
  role: MembershipRole
}

export interface SessionContext {
  userId: string
  email: string
  orgs: ActiveOrg[]
  activeOrg: ActiveOrg | null
}

/**
 * Resolve the signed-in user and the orgs they belong to.
 *
 * The membership query runs under the caller's own JWT, so the list it returns
 * is already the complete set of orgs that user may see — there is no
 * server-side filter here to forget. If RLS were removed this would silently
 * widen, which is exactly what tests/rls/isolation.test.ts guards.
 */
export async function requireSession(): Promise<SessionContext> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/sign-in')
  }

  const { data, error } = await supabase
    .from('memberships')
    .select('role, org_id, organisations(id, name)')
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(`Could not load memberships: ${error.message}`)
  }

  const orgs: ActiveOrg[] = (data ?? []).flatMap((row) => {
    const org = row.organisations as unknown as { id: string; name: string } | null
    if (!org) return []
    return [{ orgId: org.id, orgName: org.name, role: row.role }]
  })

  return {
    userId: user.id,
    email: user.email ?? '',
    orgs,
    activeOrg: orgs[0] ?? null,
  }
}
