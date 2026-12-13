import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"

export async function GET(request: NextRequest) {
  const callbackUrl = new URL("/auth/set-password", request.url)
  const invitationId = request.nextUrl.searchParams.get("invitation_id")
  if (invitationId && /^[0-9a-f-]{36}$/i.test(invitationId)) {
    callbackUrl.searchParams.set("invitation_id", invitationId)
  }
  const authError = request.nextUrl.searchParams.get("error_code")
  const code = request.nextUrl.searchParams.get("code")
  const response = NextResponse.redirect(callbackUrl)

  if (authError || !code) {
    callbackUrl.searchParams.set("error", authError === "otp_expired" ? "expired" : "invalid")
    return NextResponse.redirect(callbackUrl)
  }

  const cookieStore = await cookies()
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
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    callbackUrl.searchParams.set(
      "error",
      error.code === "otp_expired" ? "expired" : "invalid"
    )
    return NextResponse.redirect(callbackUrl)
  }

  return response
}
