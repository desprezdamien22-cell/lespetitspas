import { Moon } from "lucide-react"
import type { EveningBookSelection } from "@/lib/evening-books"
import { EveningBookCover } from "./evening-book-cover"

export function ParentEveningBook({
  selection,
  hasError,
}: {
  selection: EveningBookSelection | null
  hasError: boolean
}) {
  return (
    <section aria-labelledby="parent-evening-book-heading" className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-accent/50">
          <Moon aria-hidden="true" className="size-5 text-foreground" />
        </span>
        <h2 id="parent-evening-book-heading" className="text-lg font-semibold">
          Ce soir, on lit…
        </h2>
      </div>
      {hasError ? (
        <p role="alert" className="text-sm text-destructive">
          Le livre du soir n’a pas pu être chargé pour le moment.
        </p>
      ) : selection ? (
        <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
          <EveningBookCover src={selection.coverUrl} title={selection.title} />
          <div className="min-w-0 space-y-1">
            <h3 className="font-semibold">{selection.title || "Titre indisponible"}</h3>
            <p className="text-sm text-muted-foreground">
              {selection.author || "Auteur non renseigné"}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Aucun livre n’a encore été choisi pour ce soir.
        </p>
      )}
    </section>
  )
}
