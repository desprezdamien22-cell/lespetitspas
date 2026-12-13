import { NextResponse } from "next/server"
import {
  getEveningBookTheme,
  normalizeOpenLibraryResults,
  type ChildSection,
} from "@/lib/evening-books"
import { createClient } from "@/lib/supabase/server"

const childIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const openLibraryTimeoutMs = 5_000

export async function GET(request: Request) {
  const childId = new URL(request.url).searchParams.get("childId")
  if (!childId || !childIdPattern.test(childId)) {
    return NextResponse.json({ error: "L’identifiant de l’enfant est invalide." }, { status: 400 })
  }

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Votre session a expiré. Reconnectez-vous." }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle()
    if (profileError) {
      return NextResponse.json(
        { error: "Impossible de vérifier vos droits. Réessayez." },
        { status: 500 },
      )
    }
    if (profile?.role !== "staff") {
      return NextResponse.json(
        { error: "Seul un membre de l’équipe peut rechercher un livre." },
        { status: 403 },
      )
    }

    const { data: child, error: childError } = await supabase
      .from("children")
      .select("section")
      .eq("id", childId)
      .maybeSingle()
    if (childError) {
      return NextResponse.json({ error: "Impossible de charger la fiche de l’enfant." }, { status: 500 })
    }
    if (!child || !isChildSection(child.section)) {
      return NextResponse.json({ error: "Enfant introuvable." }, { status: 404 })
    }

    const theme = getEveningBookTheme(child.section)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), openLibraryTimeoutMs)

    try {
      const frenchResults = await searchOpenLibrary(theme.searchTerms, "fre", controller.signal)
      let books = normalizeOpenLibraryResults(frenchResults)
      if (books.length === 0) {
        const generalResults = await searchOpenLibrary(theme.searchTerms, null, controller.signal)
        books = normalizeOpenLibraryResults(generalResults)
      }

      return NextResponse.json({ books, theme: theme.label })
    } catch (error) {
      const timedOut = controller.signal.aborted
      console.error("Open Library recommendations failed", error)
      return NextResponse.json(
        {
          error: timedOut
            ? "Open Library met trop de temps à répondre. Réessayez dans quelques instants."
            : "Open Library est temporairement indisponible. Vérifiez votre connexion puis réessayez.",
        },
        { status: timedOut ? 504 : 503 },
      )
    } finally {
      clearTimeout(timeout)
    }
  } catch (error) {
    console.error("Evening book recommendation request failed", error)
    return NextResponse.json(
      { error: "Les suggestions de livres n’ont pas pu être chargées. Réessayez." },
      { status: 500 },
    )
  }
}

async function searchOpenLibrary(
  searchTerms: string,
  language: "fre" | null,
  signal: AbortSignal,
): Promise<unknown> {
  const url = new URL("https://openlibrary.org/search.json")
  url.searchParams.set("q", searchTerms)
  url.searchParams.set("fields", "key,title,author_name,cover_i")
  url.searchParams.set("limit", "12")
  if (language) url.searchParams.set("language", language)

  const response = await fetch(url, { signal, cache: "no-store" })
  if (!response.ok) throw new Error(`Open Library returned ${response.status}`)
  return response.json()
}

function isChildSection(value: string): value is ChildSection {
  return value === "bebes" || value === "moyens" || value === "grands"
}
