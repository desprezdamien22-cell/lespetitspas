import { redirect } from "next/navigation"
import {
  getRoleMismatchRedirect,
  isAuthSessionMissingError,
  isUserRole,
  type UserRole,
} from "@/lib/auth-routing"
import { createClient } from "@/lib/supabase/server"

export async function getCurrentRole(): Promise<UserRole> {
  const supabase = await createClient()
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError) {
    redirect(isAuthSessionMissingError(authError) ? "/login" : "/login?error=session")
  }
  if (!authData.user) redirect("/login")

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .maybeSingle()

  if (profileError || !isUserRole(profile?.role)) {
    redirect("/login?error=profile")
  }

  return profile.role
}

export async function requireRole(requiredRole: UserRole): Promise<void> {
  const currentRole = await getCurrentRole()
  const redirectPath = getRoleMismatchRedirect(requiredRole, currentRole)

  if (redirectPath) redirect(redirectPath)
}
