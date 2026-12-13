"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { loginErrorMessage } from "@/lib/auth-errors"
import { getRoleHomePath, isUserRole } from "@/lib/auth-routing"

export type LoginState = {
  error: string
  email: string
}

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")

  if (!email || !password) {
    return { error: "Veuillez saisir votre email et votre mot de passe.", email }
  }

  let destination: string

  try {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: loginErrorMessage(error), email }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .maybeSingle()

    if (profileError || !isUserRole(profile?.role)) {
      return {
        error: "Impossible de vérifier votre profil. Contactez l'équipe de la crèche.",
        email,
      }
    }

    destination = getRoleHomePath(profile.role)
  } catch {
    return { error: loginErrorMessage({}), email }
  }

  redirect(destination)
}

export type LogoutState = {
  error: string
}

export async function logout(
  _previousState: LogoutState,
  _formData: FormData
): Promise<LogoutState> {
  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signOut()
    if (error) return { error: "La déconnexion a échoué. Veuillez réessayer." }
  } catch {
    return { error: "La déconnexion a échoué. Vérifiez votre connexion puis réessayez." }
  }

  redirect("/login")
}
