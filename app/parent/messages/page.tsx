import Link from "next/link"
import { ArrowLeft, MessageSquarePlus } from "lucide-react"
import { DataError } from "@/components/data-error"
import { ParentMessageHistory, type ParentMessage } from "@/components/parent/parent-message-history"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

export default async function ParentMessagesPage() {
  let messages: ParentMessage[] = []
  let hasError = false

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) throw new Error("Impossible de confirmer la session parent.")

    const result = await supabase
      .from("messages")
      .select("id, content, status, created_at, children(first_name, last_name)")
      .eq("sender_id", authData.user.id)
      .order("created_at", { ascending: false })
    if (result.error) throw result.error
    messages = (result.data ?? []) as ParentMessage[]
  } catch {
    hasError = true
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold md:text-3xl">Mes messages</h1>
          <p className="text-sm text-muted-foreground">
            Retrouvez les messages envoyés à l’équipe.
          </p>
        </div>
        <Button asChild>
          <Link href="/parent/messages/new">
            <MessageSquarePlus aria-hidden="true" />
            Écrire à l’équipe
          </Link>
        </Button>
      </header>

      {hasError ? (
        <DataError message="L’historique de vos messages n’a pas pu être chargé. Vérifiez votre connexion puis réessayez." />
      ) : (
        <ParentMessageHistory messages={messages} />
      )}

      <Button asChild variant="ghost" className="-ml-2">
        <Link href="/parent">
          <ArrowLeft aria-hidden="true" />
          Retour à mes enfants
        </Link>
      </Button>
    </main>
  )
}
