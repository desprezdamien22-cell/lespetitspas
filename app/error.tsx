"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error("Unhandled application error", error)
  }, [error])

  return (
    <main className="flex min-h-full items-center justify-center px-4 py-12 sm:px-6">
      <section
        role="alert"
        className="w-full max-w-lg space-y-4 rounded-2xl border border-destructive/30 bg-card p-6 text-center sm:p-8"
      >
        <h1 className="text-xl font-semibold">Une erreur est survenue</h1>
        <p className="text-sm text-muted-foreground">
          Cette page n’a pas pu être affichée. Réessayez ou revenez à la page précédente.
        </p>
        <Button type="button" onClick={reset}>
          Réessayer
        </Button>
      </section>
    </main>
  )
}
