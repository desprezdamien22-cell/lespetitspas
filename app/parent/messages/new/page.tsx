import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { DataError } from "@/components/data-error"
import { ParentMessageForm } from "@/components/parent/parent-message-form"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

type ChildOption = { id: string; first_name: string; last_name: string }

export default async function NewParentMessagePage() {
  let children: ChildOption[] = []
  let hasError = false

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) throw new Error("Impossible de confirmer la session parent.")

    const memberships = await supabase
      .from("family_members")
      .select("child_id")
      .eq("profile_id", authData.user.id)
    if (memberships.error) throw memberships.error

    const childIds = [...new Set((memberships.data ?? []).map((member) => member.child_id))]
    if (childIds.length > 0) {
      const result = await supabase
        .from("children")
        .select("id, first_name, last_name")
        .in("id", childIds)
        .order("first_name", { ascending: true })
      if (result.error) throw result.error
      children = (result.data ?? []) as ChildOption[]
    }
  } catch {
    hasError = true
  }

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold md:text-3xl">Écrire à l’équipe</h1>
        <p className="text-sm text-muted-foreground">
          Votre message est visible par l’équipe de la crèche.
        </p>
      </header>

      {hasError ? (
        <DataError message="Le formulaire n’a pas pu être chargé. Vérifiez votre connexion puis réessayez." />
      ) : (
        <ParentMessageForm childOptions={children} />
      )}

      <Button asChild variant="ghost" className="-ml-2">
        <Link href="/parent/messages">
          <ArrowLeft aria-hidden="true" />
          Retour à mes messages
        </Link>
      </Button>
    </main>
  )
}
