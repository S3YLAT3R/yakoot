import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * OAuth / magic-link landing route. Exchanges the PKCE code for a session and
 * sends the user on.
 *
 * `next` is validated as a same-origin absolute path before use — taking it
 * verbatim would make this an open redirect.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  if (!code) {
    return NextResponse.redirect(
      `${origin}/sign-in?error=${encodeURIComponent('Sign-in link was missing a code.')}`,
    )
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return NextResponse.redirect(
      `${origin}/sign-in?error=${encodeURIComponent('Could not complete sign-in.')}`,
    )
  }

  return NextResponse.redirect(`${origin}${next}`)
}

function safeNext(value: string | null): string {
  if (!value) return '/clients'
  // Must be a single-slash-rooted relative path: "//evil.com" and
  // "https://evil.com" both leave this origin.
  if (!value.startsWith('/') || value.startsWith('//')) return '/clients'
  return value
}
