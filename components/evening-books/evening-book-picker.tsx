"use client"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { BookOpen, Moon, RotateCw } from "lucide-react"
import { chooseEveningBook } from "@/lib/actions/evening-books"
import type { EveningBook, EveningBookSelection } from "@/lib/evening-books"
import { Button } from "@/components/ui/button"
import { EveningBookCover } from "./evening-book-cover"

type RecommendationsResponse = {
  books?: EveningBook[]
  theme?: string
  error?: string
}

async function fetchRecommendations(childId: string) {
  const response = await fetch(
    `/api/evening-books/recommendations?childId=${encodeURIComponent(childId)}`,
    { cache: "no-store" },
  )
  return {
    ok: response.ok,
    result: (await response.json()) as RecommendationsResponse,
  }
}

export function EveningBookPicker({
  childId,
  initialSelection,
  initialSelectionError,
}: {
  childId: string
  initialSelection: EveningBookSelection | null
  initialSelectionError: boolean
}) {
  const [books, setBooks] = useState<EveningBook[]>([])
  const [theme, setTheme] = useState("")
  const [loadError, setLoadError] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [saveError, setSaveError] = useState("")
  const [saved, setSaved] = useState(false)
  const [isSaving, startSaving] = useTransition()
  const router = useRouter()

  useEffect(() => {
    let active = true
    fetchRecommendations(childId)
      .then(({ ok, result }) => {
        if (!active) return
        if (!ok) {
          setLoadError(result.error || "Les suggestions n’ont pas pu être chargées. Réessayez.")
          return
        }

        setLoadError("")
        setBooks(Array.isArray(result.books) ? result.books : [])
        setTheme(typeof result.theme === "string" ? result.theme : "")
      })
      .catch(() => {
        if (active) {
          setLoadError(
            "Open Library est temporairement indisponible. Vérifiez votre connexion puis réessayez.",
          )
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [childId])

  function chooseBook(book: EveningBook) {
    setSaveError("")
    setSaved(false)
    const formData = new FormData()
    formData.set("child_id", childId)
    formData.set("title", book.title)
    formData.set("author", book.author)
    formData.set("cover_url", book.coverUrl ?? "")
    formData.set("openlibrary_key", book.openLibraryKey ?? "")

    startSaving(async () => {
      const result = await chooseEveningBook(formData)
      if (!result.success) {
        setSaveError(result.error)
        return
      }
      setSaved(true)
      router.refresh()
    })
  }

  function retryRecommendations() {
    setIsLoading(true)
    setLoadError("")
    setBooks([])
    fetchRecommendations(childId)
      .then(({ ok, result }) => {
        if (!ok) {
          setLoadError(result.error || "Les suggestions n’ont pas pu être chargées. Réessayez.")
          return
        }

        setBooks(Array.isArray(result.books) ? result.books : [])
        setTheme(typeof result.theme === "string" ? result.theme : "")
      })
      .catch(() => {
        setLoadError(
          "Open Library est temporairement indisponible. Vérifiez votre connexion puis réessayez.",
        )
      })
      .finally(() => setIsLoading(false))
  }

  return (
    <section aria-labelledby="evening-book-heading" className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
      <header className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/50">
          <Moon aria-hidden="true" className="size-5 text-foreground" />
        </span>
        <div className="space-y-1">
          <h2 id="evening-book-heading" className="text-lg font-semibold">
            Livre du soir
          </h2>
          <p className="text-sm text-muted-foreground">
            Trois idées de lecture adaptées à sa section, en privilégiant les livres en français.
          </p>
        </div>
      </header>

      {initialSelectionError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          Le livre choisi pour ce soir n’a pas pu être chargé. Vérifiez que la migration du Livre du soir est appliquée.
        </p>
      )}
      {initialSelection && (
        <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
          <EveningBookCover src={initialSelection.coverUrl} title={initialSelection.title} />
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
              Choisi pour ce soir
            </p>
            <h3 className="font-semibold">{initialSelection.title || "Titre indisponible"}</h3>
            <p className="text-sm text-muted-foreground">
              {initialSelection.author || "Auteur non renseigné"}
            </p>
          </div>
        </div>
      )}

      {theme && (
        <p className="text-xs font-medium text-muted-foreground">Thème : {theme}</p>
      )}

      {isLoading ? (
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          Recherche de livres…
        </p>
      ) : loadError ? (
        <div role="alert" className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          <p className="text-sm text-destructive">{loadError}</p>
          <Button type="button" variant="outline" onClick={retryRecommendations}>
            <RotateCw aria-hidden="true" />
            Réessayer
          </Button>
        </div>
      ) : books.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed p-5 text-center">
          <BookOpen aria-hidden="true" className="mx-auto size-8 text-primary" />
          <p className="text-sm text-muted-foreground">
            Aucun livre trouvé pour cette section. Vous pouvez réessayer plus tard.
          </p>
          <Button type="button" variant="outline" onClick={retryRecommendations}>
            Réessayer
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, index) => (
            <li
              key={`${book.openLibraryKey ?? book.title}-${index}`}
              className="flex flex-col gap-3 rounded-xl border bg-background p-3"
            >
              <div className="flex items-start gap-3">
                <EveningBookCover src={book.coverUrl} title={book.title} />
                <div className="min-w-0 space-y-1">
                  <h3 className="font-semibold">{book.title || "Titre indisponible"}</h3>
                  <p className="text-sm text-muted-foreground">
                    {book.author || "Auteur non renseigné"}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => chooseBook(book)}
                className="mt-auto w-full"
              >
                {isSaving ? "Enregistrement…" : "Choisir pour ce soir"}
              </Button>
            </li>
          ))}
        </ul>
      )}

      {saveError && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {saveError}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm font-medium text-secondary-foreground">
          Le livre est choisi pour ce soir.
        </p>
      )}
    </section>
  )
}
