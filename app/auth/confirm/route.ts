import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { cookies } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"
import type { InvitationTokenType } from "@/lib/invitations"

type PendingCookie = {
  name: string
  value: string
  options: CookieOptions
}

function getSafeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/auth/set-password"
  }
  return value
}

function isInvitationTokenType(value: string | null): value is InvitationTokenType {
  return value === "invite" || value === "recovery"
}

function failureUrl(request: NextRequest): URL {
  const url = new URL("/auth/set-password", request.url)
  url.searchParams.set("error", "expired")
  const invitationId = request.nextUrl.searchParams.get("invitation_id")
  if (invitationId && /^[0-9a-f-]{36}$/i.test(invitationId)) {
    url.searchParams.set("invitation_id", invitationId)
  }
  return url
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash")
  const tokenType = request.nextUrl.searchParams.get("type")
  const invitationId = request.nextUrl.searchParams.get("invitation_id")
  const nextPath = getSafeNextPath(request.nextUrl.searchParams.get("next"))

  const cookieStore = await cookies()
  const pendingCookies = new Map<string, PendingCookie>()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
            pendingCookies.set(name, { name, value, options })
          })
        },
      },
    }
  )

  const { error: signOutError } = await supabase.auth.signOut({ scope: "local" })
  if (signOutError) {
    const response = NextResponse.redirect(failureUrl(request))
    pendingCookies.forEach(({ name, value, options }) =>
      response.cookies.set(name, value, options)
    )
    return response
  }

  if (
    !tokenHash ||
    !isInvitationTokenType(tokenType) ||
    !invitationId ||
    !/^[0-9a-f-]{36}$/i.test(invitationId)
  ) {
    const response = NextResponse.redirect(failureUrl(request))
    pendingCookies.forEach(({ name, value, options }) =>
      response.cookies.set(name, value, options)
    )
    return response
  }

  const { error: verifyError } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: tokenType,
  })
  if (verifyError) {
    const response = NextResponse.redirect(failureUrl(request))
    pendingCookies.forEach(({ name, value, options }) =>
      response.cookies.set(name, value, options)
    )
    return response
  }

  const destination = new URL(nextPath, request.url)
  if (destination.origin !== request.nextUrl.origin) {
    return NextResponse.redirect(failureUrl(request))
  }
  destination.searchParams.set("invitation_id", invitationId)
  const response = NextResponse.redirect(destination)
  pendingCookies.forEach(({ name, value, options }) =>
    response.cookies.set(name, value, options)
  )
  return response
}
