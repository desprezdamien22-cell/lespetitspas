import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, HeartPulse, MessageCircle, Pill, UsersRound } from "lucide-react"
import { ChildAvatar } from "@/components/child-avatar"
import { DataError } from "@/components/data-error"
import { ParentInvitationButton } from "@/components/staff/parent-invitation-button"
import { ChildTimeline, type ChildEvent } from "@/components/staff/child-timeline"
import { EveningBookPicker } from "@/components/evening-books/evening-book-picker"
import { Button } from "@/components/ui/button"
import type { EveningBookSelection } from "@/lib/evening-books"
import {
  formatParisTime,
  getParisDateKey,
  getParisDayRange,
  isDateKey,
} from "@/lib/events"
import { createClient } from "@/lib/supabase/server"

type ChildRecord = {
  id: string
  first_name: string
  last_name: string
  section: "bebes" | "moyens" | "grands"
  photo_url: string | null
  allergies: string | null
  medication_authorized: boolean
}

type RelatedProfile = {
  id: string
  first_name: string | null
  last_name: string | null
  email: string | null
}
type FamilyMember = {
  child_id: string
  profile_id: string
  relationship: string
  invited_at: string | null
  profiles: RelatedProfile | RelatedProfile[] | null
}

type ChildSummaryData = {
  familyMembers: FamilyMember[]
  unreadCount: number
  events: ChildEvent[]
  eveningBook: EveningBookSelection | null
  eveningBookError: boolean
}

const sectionLabels: Record<ChildRecord["section"], string> = {
  bebes: "Bébés",
  moyens: "Moyens",
  grands: "Grands",
}

const relationshipLabels: Record<string, string> = {
  mere: "Mère",
  pere: "Père",
  tuteur: "Tuteur·rice",
  autre: "Proche",
}

export default async function ChildDetailPage({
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

  let supabase: Awaited<ReturnType<typeof createClient>> | null = null
  let child: ChildRecord | null = null
  let childSummaryData: ChildSummaryData | null = null
  let childError = false
  let today = ""
  let selectedDate = ""
  let lastSyncedAt = ""

  try {
    supabase = await createClient()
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
    if (!dayRange) throw new Error("Date de timeline invalide")

    const result = await supabase
      .from("children")
      .select("id, first_name, last_name, section, photo_url, allergies, medication_authorized")
      .eq("id", id)
      .maybeSingle()
    child = result.data as ChildRecord | null
    childError = Boolean(result.error)

    if (!childError && child) {
      const [familyResult, unreadResult, eventsResult] = await Promise.all([
        supabase
          .from("family_members")
          .select("child_id, profile_id, relationship, invited_at, profiles(id, first_name, last_name, email)")
          .eq("child_id", id),
        supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("child_id", id)
          .eq("status", "nouveau"),
        supabase
          .from("events")
          .select(
            "id, type, created_at, note, meal_moment, meal_quality, nap_start, nap_end, nap_duration_min, nap_quality, activity_name, medication_name, medication_dose, medication_time, incident_type, incident_severity, profiles(first_name)"
          )
          .eq("child_id", id)
          .gte("created_at", dayRange.start)
          .lt("created_at", dayRange.end)
          .order("created_at", { ascending: false }),
      ])
      const eveningBookResult = await supabase
        .from("evening_books")
        .select("id, child_id, title, author, cover_url, openlibrary_key, chosen_for")
        .eq("child_id", id)
        .eq("chosen_for", today)
        .maybeSingle()
      if (familyResult.error || unreadResult.error || eventsResult.error) {
        childError = true
      } else {
        const selectedBook = eveningBookResult.data
        childSummaryData = {
          familyMembers: (familyResult.data ?? []) as FamilyMember[],
          unreadCount: unreadResult.count ?? 0,
          events: (eventsResult.data ?? []) as ChildEvent[],
          eveningBook: selectedBook
            ? {
                id: selectedBook.id,
                childId: selectedBook.child_id,
                title: selectedBook.title,
                author: selectedBook.author,
                coverUrl: selectedBook.cover_url,
                openLibraryKey: selectedBook.openlibrary_key,
                chosenFor: selectedBook.chosen_for,
              }
            : null,
          eveningBookError: Boolean(eveningBookResult.error),
        }
      }
    }
  } catch {
    childError = true
  }

  if (childError || !supabase) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="La fiche de l’enfant n’a pas pu être chargée. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  if (!child) notFound()
  if (!childSummaryData) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="La timeline et le résumé de l’enfant n’ont pas pu être chargés. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  const childRecord = child
  const { familyMembers, unreadCount, events, eveningBook, eveningBookError } = childSummaryData

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <BackLink />

      <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:p-7">
        <ChildAvatar
          id={childRecord.id}
          firstName={childRecord.first_name}
          lastName={childRecord.last_name}
          photoUrl={childRecord.photo_url}
          size="lg"
        />
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            {sectionLabels[childRecord.section]}
          </p>
          <h1 className="text-2xl font-semibold md:text-3xl">
            {childRecord.first_name} {childRecord.last_name}
          </h1>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <HeartPulse aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Allergies</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {childRecord.allergies?.trim() || "Aucune allergie renseignée"}
          </p>
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Pill aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Médicaments</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {childRecord.medication_authorized
              ? "Autorisation parentale enregistrée"
              : "Aucune autorisation parentale"}
          </p>
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <UsersRound aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Parents rattachés</h2>
          </div>
          {familyMembers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun parent rattaché</p>
          ) : (
            <ul className="space-y-3">
              {familyMembers.map((member, index) => {
                const profile = Array.isArray(member.profiles)
                  ? member.profiles[0]
                  : member.profiles
                const name = [profile?.first_name, profile?.last_name]
                  .filter(Boolean)
                  .join(" ")
                return (
                  <li
                    key={`${member.relationship}-${profile?.email ?? index}`}
                    className="text-sm"
                  >
                    <span className="font-medium">
                      {name || profile?.email || "Parent"}
                    </span>
                    <span className="ml-2 text-muted-foreground">
                      {relationshipLabels[member.relationship] ?? "Proche"}
                    </span>
                    {name && profile?.email && (
                      <span className="block text-muted-foreground">{profile.email}</span>
                    )}
                    <ParentInvitationButton
                      childId={childRecord.id}
                      profileId={member.profile_id}
                      invitedAt={member.invited_at}
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Messages non lus</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {unreadCount} message{unreadCount === 1 ? "" : "s"} à traiter
          </p>
        </article>
      </section>

      <EveningBookPicker
        childId={childRecord.id}
        initialSelection={eveningBook}
        initialSelectionError={eveningBookError}
      />

      <ChildTimeline
        childId={childRecord.id}
        medicationAuthorized={childRecord.medication_authorized}
        events={events}
        selectedDate={selectedDate}
        today={today}
        lastSyncedAt={lastSyncedAt}
      />
    </main>
  )
}

function BackLink() {
  return (
    <Button asChild variant="ghost" className="-ml-2">
      <Link href="/staff">
        <ArrowLeft aria-hidden="true" />
        Retour aux enfants
      </Link>
    </Button>
  )
}
