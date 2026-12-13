import Link from "next/link"
import { ArrowRight, MessageSquarePlus } from "lucide-react"
import { ChildAvatar } from "@/components/child-avatar"
import { DataError } from "@/components/data-error"
import { Button } from "@/components/ui/button"
import { formatParisTime, getParisDayRange, getParisDateKey, type EventType } from "@/lib/events"
import { createClient } from "@/lib/supabase/server"

type ChildRecord = {
  id: string
  first_name: string
  last_name: string
  section: "bebes" | "moyens" | "grands"
  photo_url: string | null
}

type TodayEvent = {
  child_id: string
  type: EventType
  created_at: string
  note: string | null
  activity_name: string | null
  medication_name: string | null
  meal_moment: "matin" | "midi" | "gouter" | null
}

const sectionLabels: Record<ChildRecord["section"], string> = {
  bebes: "Bébés",
  moyens: "Moyens",
  grands: "Grands",
}

const sectionBadgeColors: Record<ChildRecord["section"], string> = {
  bebes: "bg-primary/25 text-foreground",
  moyens: "bg-secondary/25 text-foreground",
  grands: "bg-accent/60 text-foreground",
}

const eventLabels: Record<EventType, string> = {
  repas: "Repas",
  sieste: "Sieste",
  activite: "Activité",
  medicament: "Médicament",
  incident: "Incident",
}

function getEventDetail(event: TodayEvent): string | null {
  if (event.note?.trim()) return event.note.trim()
  if (event.activity_name) return event.activity_name
  if (event.medication_name) return event.medication_name
  if (event.meal_moment) {
    return {
      matin: "Matin",
      midi: "Midi",
      gouter: "Goûter",
    }[event.meal_moment]
  }
  return null
}

export default async function ParentPage() {
  let children: ChildRecord[] = []
  let latestEvents: Record<string, TodayEvent> = {}
  let hasError = false

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) throw new Error("Impossible de confirmer la session parent.")

    const familyResult = await supabase
      .from("family_members")
      .select("child_id")
      .eq("profile_id", authData.user.id)
    if (familyResult.error) throw familyResult.error

    const childIds = [...new Set((familyResult.data ?? []).map((member) => member.child_id))]
    if (childIds.length > 0) {
      const [childrenResult, eventsResult] = await Promise.all([
        supabase
          .from("children")
          .select("id, first_name, last_name, section, photo_url")
          .in("id", childIds)
          .order("first_name", { ascending: true }),
        (async () => {
          const today = getParisDateKey(new Date())
          const range = getParisDayRange(today)
          if (!range) throw new Error("Impossible de calculer la date du jour.")
          return supabase
            .from("events")
            .select("child_id, type, created_at, note, activity_name, medication_name, meal_moment")
            .in("child_id", childIds)
            .gte("created_at", range.start)
            .lt("created_at", range.end)
            .order("created_at", { ascending: false })
        })(),
      ])
      if (childrenResult.error) throw childrenResult.error
      if (eventsResult.error) throw eventsResult.error

      children = (childrenResult.data ?? []) as ChildRecord[]
      latestEvents = (eventsResult.data ?? []).reduce<Record<string, TodayEvent>>(
        (latest, event) => {
          if (!latest[event.child_id]) latest[event.child_id] = event as TodayEvent
          return latest
        },
        {}
      )
    }
  } catch {
    hasError = true
  }

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold md:text-3xl">Mes enfants</h1>
          <p className="text-sm text-muted-foreground">
            Retrouvez les nouvelles de vos enfants à la crèche.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/parent/messages">
              <ArrowRight aria-hidden="true" />
              Mes messages
            </Link>
          </Button>
          <Button asChild>
            <Link href="/parent/messages/new">
              <MessageSquarePlus aria-hidden="true" />
              Écrire à l’équipe
            </Link>
          </Button>
        </div>
      </header>

      {hasError ? (
        <DataError message="La liste de vos enfants n’a pas pu être chargée. Vérifiez votre connexion puis réessayez." />
      ) : children.length === 0 ? (
        <section className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <h2 className="font-semibold">Aucun enfant rattaché, contactez la crèche</h2>
        </section>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {children.map((child) => {
            const latestEvent = latestEvents[child.id]
            const eventDetail = latestEvent ? getEventDetail(latestEvent) : null

            return (
              <li key={child.id}>
                <Link
                  href={`/parent/children/${child.id}`}
                  className="group flex h-full flex-col gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
                >
                  <div className="flex items-center gap-4">
                    <ChildAvatar
                      id={child.id}
                      firstName={child.first_name}
                      lastName={child.last_name}
                      photoUrl={child.photo_url}
                    />
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold group-hover:text-primary">
                        {child.first_name} {child.last_name}
                      </h2>
                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${sectionBadgeColors[child.section]}`}
                      >
                        {sectionLabels[child.section]}
                      </span>
                    </div>
                  </div>

                  <div className="min-h-16 rounded-xl bg-muted/70 p-3">
                    <p className="text-xs font-semibold text-muted-foreground">
                      Dernier événement aujourd’hui
                    </p>
                    {latestEvent ? (
                      <p className="mt-1 text-sm">
                        <span className="font-medium">{eventLabels[latestEvent.type]}</span>
                        {eventDetail && <span className="text-muted-foreground"> · {eventDetail}</span>}
                        <time
                          dateTime={latestEvent.created_at}
                          className="ml-2 whitespace-nowrap text-xs text-muted-foreground"
                        >
                          {formatParisTime(new Date(latestEvent.created_at))}
                        </time>
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Aucun événement enregistré aujourd’hui
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
