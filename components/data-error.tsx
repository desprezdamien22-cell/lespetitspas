import { AlertCircle } from "lucide-react"
import { RetryButton } from "@/components/retry-button"

export function DataError({ message }: { message: string }) {
  return (
    <section
      role="alert"
      className="flex flex-col items-center gap-4 rounded-xl border border-destructive/30 bg-destructive/5 px-6 py-10 text-center"
    >
      <AlertCircle aria-hidden="true" className="size-8 text-destructive" />
      <div className="space-y-1">
        <h2 className="font-semibold">Chargement impossible</h2>
        <p className="max-w-lg text-sm text-muted-foreground">{message}</p>
      </div>
      <RetryButton />
    </section>
  )
}
