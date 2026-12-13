"use server"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { loginErrorMessage } from "@/lib/auth-errors"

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

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: loginErrorMessage(error), email }
  } catch {
    return { error: loginErrorMessage({}), email }
  }

  // La redirection selon le rôle (staff / parent) sera ajoutée avec US-05.
  redirect("/")
}
