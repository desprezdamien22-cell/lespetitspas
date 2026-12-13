"use server"

import { redirect } from "next/navigation"
import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export type PasswordState = { error: string }

export async function setParentPassword(
  _previousState: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  await requireRole("parent")

  const password = formData.get("password")
  const confirmation = formData.get("confirmation")
  if (
    typeof password !== "string" ||
    typeof confirmation !== "string" ||
    password.length < 8 ||
    password.length > 72
  ) {
    return { error: "Le mot de passe doit contenir entre 8 et 72 caractères." }
  }
  if (password !== confirmation) {
    return { error: "Les deux mots de passe ne correspondent pas." }
  }

  try {
    const supabase = await createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      return {
        error:
          error.code === "weak_password"
            ? "Ce mot de passe est trop facile à deviner. Choisissez-en un autre."
            : "Le mot de passe n’a pas pu être enregistré. Le lien a peut-être expiré ; demandez une nouvelle invitation à la crèche.",
      }
    }
  } catch {
    return { error: "Le mot de passe n’a pas pu être enregistré. Vérifiez votre connexion puis réessayez." }
  }

  redirect("/parent")
}
