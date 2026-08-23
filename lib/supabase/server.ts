import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { publicEnv } from '@/lib/env'
import type { Database } from '@/lib/types/database'

/**
 * A request-scoped Supabase client for Server Components, Server Actions and
 * route handlers.
 *
 * Always create a new one per render — never hoist it to a module constant, or
 * one request's session leaks into another's.
 *
 * This client carries the caller's JWT, so every query it runs is subject to
 * row-level security. That is the point: tenant isolation is enforced by the
 * database rather than by remembering to add `.eq('org_id', ...)` at each call
 * site.
 */
export async function createClient() {
  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = publicEnv()
  const cookieStore = await cookies()

  return createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options)
            }
          } catch {
            // Server Components cannot write cookies. The middleware refreshes
            // the session on every request, so ignoring this is safe here and
            // is the documented pattern.
          }
        },
      },
    },
  )
}
