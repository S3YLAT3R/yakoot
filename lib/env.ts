import { z } from 'zod'

/**
 * Environment validation.
 *
 * Read-only integrations are a product rule, not a preference, so the scope
 * allowlist that enforces it lives here too — see lib/oauth-scopes.ts, which
 * this module will call at startup from Milestone 5 onward.
 */

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('NEXT_PUBLIC_SUPABASE_URL must be a URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'NEXT_PUBLIC_SUPABASE_ANON_KEY is required'),
})

export type PublicEnv = z.infer<typeof publicSchema>

/**
 * Next.js inlines `process.env.NEXT_PUBLIC_*` at build time only when the
 * property is accessed literally, so these cannot be read through a loop or a
 * dynamic key.
 */
export function publicEnv(): PublicEnv {
  const parsed = publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  })

  if (!parsed.success) {
    throw new Error(
      `Invalid Supabase environment.\n${parsed.error.issues
        .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
        .join('\n')}\nCopy .env.example to .env.local and fill it in.`,
    )
  }

  return parsed.data
}
