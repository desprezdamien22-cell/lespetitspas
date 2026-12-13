"use server"

import { revalidatePath } from "next/cache"
import { getParisDateKey } from "@/lib/events"
import { createClient } from "@/lib/supabase/server"

export type ChooseEveningBookResult = {
  success: boolean
  error: string
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const allowedCoverHost = "covers.openlibrary.org"

function readFormValue(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value.trim() : ""
}

function isAllowedCoverUrl(value: string): boolean {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === "https:" && url.hostname === allowedCoverHost
  } catch {
    return false
  }
}

export async function chooseEveningBook(formData: FormData): Promise<ChooseEveningBookResult> {
  const childId = readFormValue(formData, "child_id")
  const title = readFormValue(formData, "title")
  const author = readFormValue(formData, "author")
  const coverUrl = readFormValue(formData, "cover_url")
  const openLibraryKey = readFormValue(formData, "openlibrary_key")

  if (
    !uuidPattern.test(childId) ||
    !title ||
    title.length > 500 ||
    !author ||
    author.length > 300 ||
    !isAllowedCoverUrl(coverUrl) ||
    (openLibraryKey && !/^\/works\/[A-Za-z0-9]+$/.test(openLibraryKey))
  ) {
    return { success: false, error: "Les informations du livre sont invalides." }
  }

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      return { success: false, error: "Votre session a expiré. Reconnectez-vous." }
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle()
    if (profileError) {
      return { success: false, error: "Impossible de vérifier vos droits. Réessayez." }
    }
    if (profile?.role !== "staff") {
      return { success: false, error: "Seul un membre de l’équipe peut choisir un livre." }
    }

    const { error: saveError } = await supabase.from("evening_books").upsert(
      {
        child_id: childId,
        title,
        author,
        cover_url: coverUrl || null,
        openlibrary_key: openLibraryKey || null,
        chosen_by: authData.user.id,
        chosen_for: getParisDateKey(new Date()),
      },
      { onConflict: "child_id,chosen_for" },
    )
    if (saveError) {
      console.error("Evening book selection could not be saved", saveError)
      return {
        success: false,
        error:
          "Le livre n’a pas pu être enregistré. Vérifiez que la migration du Livre du soir a été appliquée, puis réessayez.",
      }
    }

    revalidatePath(`/staff/children/${childId}`)
    revalidatePath(`/parent/children/${childId}`)
    return { success: true, error: "" }
  } catch (error) {
    console.error("Evening book selection failed", error)
    return {
      success: false,
      error: "Une erreur réseau a empêché l’enregistrement du livre. Réessayez.",
    }
  }
}
