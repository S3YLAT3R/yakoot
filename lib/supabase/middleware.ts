import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { publicEnv } from '@/lib/env'
import type { Database } from '@/lib/types/database'

/** Routes reachable without a session. Everything else redirects to sign-in. */
const PUBLIC_PATHS = ['/sign-in', '/auth/callback', '/auth/sign-out']

function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/**
 * Refreshes the Supabase session on every request and writes rotated tokens
 * back onto the response.
 *
 * Two details are easy to get wrong and expensive when wrong:
 *
 * 1. `setAll` receives a second `headers` argument carrying
 *    `Cache-Control: private, no-cache, ...`. Those must be copied onto the
 *    response, or a CDN can cache a response that sets one user's session
 *    cookie and serve it to somebody else.
 * 2. The response object that gets the cookies must be the one returned. On a
 *    redirect the cookies have to be re-applied to the redirect response, or
 *    the refreshed session is dropped and the user bounces in a loop.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request })

  const { NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY } = publicEnv()

  const supabase = createServerClient<Database>(
    NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value)
          }
        },
      },
    },
  )

  // Must be awaited before returning: this is what triggers the refresh and
  // therefore the setAll above.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  if (!user && !isPublicPath(pathname)) {
    const signIn = request.nextUrl.clone()
    signIn.pathname = '/sign-in'
    signIn.searchParams.set('next', pathname)
    const redirect = NextResponse.redirect(signIn)
    // Carry over any cookies the refresh just set.
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie)
    }
    return redirect
  }

  if (user && pathname === '/sign-in') {
    const home = request.nextUrl.clone()
    home.pathname = '/clients'
    home.search = ''
    const redirect = NextResponse.redirect(home)
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie)
    }
    return redirect
  }

  return response
}
