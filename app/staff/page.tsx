import { DataError } from "@/components/data-error"
import { ChildrenGrid } from "@/components/staff/children-grid"
import type { ChildSummary } from "@/lib/children"
import { createClient } from "@/lib/supabase/server"

export default async function StaffPage() {
  let children: ChildSummary[] | null = null
  let hasError = false

  try {
    const supabase = await createClient()
    const result = await supabase
      .from("children")
      .select("id, first_name, last_name, section, photo_url")
      .order("first_name", { ascending: true })
    children = result.data as ChildSummary[] | null
    hasError = Boolean(result.error)
  } catch {
    hasError = true
  }

  if (hasError) {
    return (
      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <h1 className="text-2xl font-semibold md:text-3xl">Les enfants</h1>
        <DataError message="La liste des enfants n’a pas pu être chargée. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold md:text-3xl">Les enfants</h1>
        <p className="text-sm text-muted-foreground">
          Consultez les enfants accueillis à la crèche.
        </p>
      </div>
      <ChildrenGrid childRecords={children ?? []} />
    </main>
  )
}
