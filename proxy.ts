import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { isAuthSessionMissingError } from "@/lib/auth-routing"

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const refreshedCookies: {
    name: string
    value: string
    options: CookieOptions
  }[] = []

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          refreshedCookies.push(...cookiesToSet)
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data, error } = await supabase.auth.getUser()

  const sessionVerificationFailed = error && !isAuthSessionMissingError(error)

  if (sessionVerificationFailed || !data.user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    if (sessionVerificationFailed) loginUrl.searchParams.set("error", "session")

    const redirectResponse = NextResponse.redirect(loginUrl)
    refreshedCookies.forEach(({ name, value, options }) =>
      redirectResponse.cookies.set(name, value, options)
    )
    return redirectResponse
  }

  return response
}

export const config = {
  matcher: ["/staff/:path*", "/parent/:path*"],
}
