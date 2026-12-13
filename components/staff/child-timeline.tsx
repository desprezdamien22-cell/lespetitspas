"use client"

import { CalendarDays, Clock3 } from "lucide-react"
import { EventEntryDialog } from "@/components/staff/event-entry-dialog"
import { Button } from "@/components/ui/button"
import { formatParisTime, type EventType } from "@/lib/events"

type EventAuthor = { first_name: string | null } | { first_name: string | null }[] | null

export type ChildEvent = {
  id: string
  type: EventType
  created_at: string
  note: string | null
  meal_moment: "matin" | "midi" | "gouter" | null
  meal_quality: "tout" | "moitie" | "peu" | "rien" | null
  nap_start: string | null
  nap_end: string | null
  nap_duration_min: number | null
  nap_quality: "calme" | "agitee" | "reveil_precoce" | null
  activity_name: string | null
  medication_name: string | null
  medication_dose: string | null
  medication_time: string | null
  incident_type: "chute" | "morsure" | "fievre" | "autre" | null
  incident_severity: "leger" | "modere" | "urgent" | null
  profiles: EventAuthor
}

const typeLabels: Record<EventType, string> = {
  repas: "Repas",
  sieste: "Sieste",
  activite: "Activité",
  medicament: "Médicament",
  incident: "Incident",
}

const typeBadgeClasses: Record<EventType, string> = {
  repas: "bg-accent/70 text-foreground",
  sieste: "bg-secondary/25 text-foreground",
  activite: "bg-primary/25 text-foreground",
  medicament: "bg-destructive/15 text-foreground",
  incident: "bg-chart-4/20 text-foreground",
}

const valueLabels: Record<string, string> = {
  matin: "Matin",
  midi: "Midi",
  gouter: "Goûter",
  tout: "Tout",
  moitie: "La moitié",
  peu: "Peu",
  rien: "Rien",
  calme: "Calme",
  agitee: "Agitée",
  reveil_precoce: "Réveil précoce",
  chute: "Chute",
  morsure: "Morsure",
  fievre: "Fièvre",
  autre: "Autre",
  leger: "Léger",
  modere: "Modéré",
  urgent: "Urgent",
}

function getAuthorName(author: EventAuthor): string {
  const profile = Array.isArray(author) ? author[0] : author
  return profile?.first_name?.trim() || "Équipe"
}

function getEventDescription(event: ChildEvent): string {
  switch (event.type) {
    case "repas":
      return [event.meal_moment && valueLabels[event.meal_moment], event.meal_quality && valueLabels[event.meal_quality]]
        .filter(Boolean)
        .join(" · ")
    case "sieste":
      return [
        event.nap_start && event.nap_end && `${event.nap_start.slice(0, 5)} – ${event.nap_end.slice(0, 5)}`,
        event.nap_duration_min !== null &&
          `${Math.floor(event.nap_duration_min / 60)} h ${String(event.nap_duration_min % 60).padStart(2, "0")}`,
        event.nap_quality && valueLabels[event.nap_quality],
      ]
        .filter(Boolean)
        .join(" · ")
    case "activite":
      return event.activity_name ?? ""
    case "medicament":
      return [
        event.medication_name,
        event.medication_dose,
        event.medication_time?.slice(0, 5),
      ]
        .filter(Boolean)
        .join(" · ")
    case "incident":
      return [
        event.incident_type && valueLabels[event.incident_type],
        event.incident_severity && valueLabels[event.incident_severity],
      ]
        .filter(Boolean)
        .join(" · ")
  }
}

export function ChildTimeline({
  childId,
  medicationAuthorized,
  events,
  selectedDate,
  today,
  lastSyncedAt,
  readOnly = false,
  basePath = "/staff/children",
}: {
  childId: string
  medicationAuthorized: boolean
  events: ChildEvent[]
  selectedDate: string
  today: string
  lastSyncedAt: string
  readOnly?: boolean
  basePath?: string
}) {
  const isToday = selectedDate === today

  return (
    <section aria-labelledby="timeline-heading" className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <h2 id="timeline-heading" className="text-xl font-semibold">
            Journal de la journée
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 aria-hidden="true" className="size-3.5" />
            Dernière synchronisation : {lastSyncedAt}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <form
            action={`${basePath}/${childId}`}
            method="get"
            className="flex items-end gap-2"
          >
            <label htmlFor="timeline-date" className="space-y-2">
              <span className="block text-sm font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays aria-hidden="true" className="size-4" />
                  {isToday ? "Aujourd’hui" : "Choisir une date"}
                </span>
              </span>
              <input
                id="timeline-date"
                name="date"
                type="date"
                defaultValue={selectedDate}
                max={today}
                className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <Button type="submit" variant="outline" className="h-10">
              Afficher
            </Button>
          </form>
          {!readOnly && (
            <EventEntryDialog
              childId={childId}
              medicationAuthorized={medicationAuthorized}
            />
          )}
        </div>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card/70 px-6 py-12 text-center">
          <CalendarDays aria-hidden="true" className="size-10 text-primary" />
          <h3 className="font-semibold">
            {isToday
              ? "Aucun événement enregistré aujourd'hui"
              : "Aucun événement enregistré pour cette date"}
          </h3>
          <p className="max-w-md text-sm text-muted-foreground">
            Les repas, siestes et autres moments de la journée apparaîtront ici.
          </p>
          {!readOnly && (
            <EventEntryDialog
              childId={childId}
              medicationAuthorized={medicationAuthorized}
            />
          )}
        </div>
      ) : (
        <ol className="space-y-3">
          {events.map((event) => (
            <li
              key={event.id}
              className="grid grid-cols-[auto_1fr] gap-x-4 rounded-xl border bg-card p-4 sm:grid-cols-[5rem_1fr] sm:gap-x-5 sm:p-5"
            >
              <time
                dateTime={event.created_at}
                className="row-span-2 pt-1 text-sm font-semibold tabular-nums text-foreground"
              >
                {formatParisTime(new Date(event.created_at))}
              </time>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${typeBadgeClasses[event.type]}`}
                >
                  {typeLabels[event.type]}
                </span>
                <span className="text-sm font-medium">{getEventDescription(event)}</span>
              </div>
              <div className="col-start-2 mt-2 space-y-1">
                {event.note && (
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {event.note}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Saisi par {getAuthorName(event.profiles)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
