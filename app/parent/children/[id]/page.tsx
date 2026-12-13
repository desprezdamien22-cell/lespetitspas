import { notFound, redirect } from "next/navigation"
import { ChildAvatar } from "@/components/child-avatar"
import { DataError } from "@/components/data-error"
import { ParentEveningBook } from "@/components/evening-books/parent-evening-book"
import { ChildTimeline, type ChildEvent } from "@/components/staff/child-timeline"
import { getParisDateKey, getParisDayRange, isDateKey, formatParisTime } from "@/lib/events"
import type { EveningBookSelection } from "@/lib/evening-books"
import { createClient } from "@/lib/supabase/server"

type ChildRecord = {
  id: string
  first_name: string
  last_name: string
  section: "bebes" | "moyens" | "grands"
  photo_url: string | null
}

const sectionLabels: Record<ChildRecord["section"], string> = {
  bebes: "Bébés",
  moyens: "Moyens",
  grands: "Grands",
}

export default async function ParentChildPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ date?: string | string[] }>
}) {
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    notFound()
  }

  let child: ChildRecord | null = null
  let events: ChildEvent[] = []
  let selectedDate = ""
  let today = ""
  let lastSyncedAt = ""
  let hasError = false
  let notRelated = false
  let eveningBook: EveningBookSelection | null = null
  let eveningBookError = false

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) throw new Error("Impossible de confirmer la session parent.")

    const membership = await supabase
      .from("family_members")
      .select("child_id")
      .eq("profile_id", authData.user.id)
      .eq("child_id", id)
      .maybeSingle()
    if (membership.error) throw membership.error
    if (!membership.data) {
      notRelated = true
    } else {
      const syncedAt = new Date()
      today = getParisDateKey(syncedAt)
      lastSyncedAt = formatParisTime(syncedAt)
      const search = await searchParams
      const requestedDate = Array.isArray(search.date) ? search.date[0] : search.date
      selectedDate =
        requestedDate && isDateKey(requestedDate) && requestedDate <= today
          ? requestedDate
          : today
      const dayRange = getParisDayRange(selectedDate)
      if (!dayRange) throw new Error("Date de timeline invalide.")

      const [childResult, eventsResult, eveningBookResult] = await Promise.all([
        supabase
          .from("children")
          .select("id, first_name, last_name, section, photo_url")
          .eq("id", id)
          .maybeSingle(),
        supabase
          .from("events")
          .select(
            "id, type, created_at, note, meal_moment, meal_quality, nap_start, nap_end, nap_duration_min, nap_quality, activity_name, medication_name, medication_dose, medication_time, incident_type, incident_severity, profiles(first_name)"
          )
          .eq("child_id", id)
          .gte("created_at", dayRange.start)
          .lt("created_at", dayRange.end)
          .order("created_at", { ascending: false }),
        supabase
          .from("evening_books")
          .select("id, child_id, title, author, cover_url, openlibrary_key, chosen_for")
          .eq("child_id", id)
          .eq("chosen_for", today)
          .maybeSingle(),
      ])
      if (childResult.error) throw childResult.error
      if (eventsResult.error) throw eventsResult.error
      child = childResult.data as ChildRecord | null
      events = (eventsResult.data ?? []) as ChildEvent[]
      if (eveningBookResult.error) {
        eveningBookError = true
      } else if (eveningBookResult.data) {
        const selection = eveningBookResult.data
        eveningBook = {
          id: selection.id,
          childId: selection.child_id,
          title: selection.title,
          author: selection.author,
          coverUrl: selection.cover_url,
          openLibraryKey: selection.openlibrary_key,
          chosenFor: selection.chosen_for,
        }
      }
      if (!child) notRelated = true
    }
  } catch {
    hasError = true
  }

  if (notRelated) redirect("/parent")
  if (hasError) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <DataError message="La fiche de votre enfant n’a pas pu être chargée. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }
  if (!child) notFound()

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:p-7">
        <ChildAvatar
          id={child.id}
          firstName={child.first_name}
          lastName={child.last_name}
          photoUrl={child.photo_url}
          size="lg"
        />
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            {sectionLabels[child.section]}
          </p>
          <h1 className="text-2xl font-semibold md:text-3xl">
            {child.first_name} {child.last_name}
          </h1>
        </div>
      </section>

      <ParentEveningBook selection={eveningBook} hasError={eveningBookError} />

      <ChildTimeline
        childId={child.id}
        medicationAuthorized={false}
        events={events}
        selectedDate={selectedDate}
        today={today}
        lastSyncedAt={lastSyncedAt}
        readOnly
        basePath="/parent/children"
      />
    </main>
  )
}
