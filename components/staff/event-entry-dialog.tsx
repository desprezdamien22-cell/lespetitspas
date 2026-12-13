"use client"

import { useActionState, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { insertEvent, type EventActionState } from "@/lib/actions/events"
import {
  calculateNapDuration,
  canSubmitMedication,
  type EventType,
} from "@/lib/events"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const initialState: EventActionState = { error: "" }

const eventTypes: { value: EventType; label: string }[] = [
  { value: "repas", label: "Repas" },
  { value: "sieste", label: "Sieste" },
  { value: "activite", label: "Activité" },
  { value: "medicament", label: "Médicament" },
  { value: "incident", label: "Incident" },
]

const fieldClassName =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function EventEntryDialog({
  childId,
  medicationAuthorized,
}: {
  childId: string
  medicationAuthorized: boolean
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [instance, setInstance] = useState(0)

  function openDialog() {
    setInstance((value) => value + 1)
    setIsOpen(true)
  }

  return (
    <>
      <Button type="button" onClick={openDialog}>
        Ajouter un événement
      </Button>
      {isOpen && (
        <EventEntryForm
          key={instance}
          childId={childId}
          medicationAuthorized={medicationAuthorized}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

function EventEntryForm({
  childId,
  medicationAuthorized,
  onClose,
}: {
  childId: string
  medicationAuthorized: boolean
  onClose: () => void
}) {
  const [state, formAction, isPending] = useActionState(insertEvent, initialState)
  const [eventType, setEventType] = useState<EventType>("repas")
  const [napStart, setNapStart] = useState("")
  const [napEnd, setNapEnd] = useState("")
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false)
  const router = useRouter()
  const napDuration = calculateNapDuration(napStart, napEnd)
  const medicationReady = canSubmitMedication(
    medicationAuthorized,
    authorizationConfirmed
  )

  useEffect(() => {
    if (state.success) {
      onClose()
      router.refresh()
    }
  }, [onClose, router, state.success])

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 md:items-center md:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isPending) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-dialog-title"
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-background shadow-xl md:max-w-xl md:rounded-2xl"
      >
        <header className="flex items-center justify-between border-b bg-card px-5 py-4 sm:px-6">
          <div>
            <h2 id="event-dialog-title" className="text-xl font-semibold">
              Ajouter un événement
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choisissez un type puis renseignez les détails.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Fermer"
            disabled={isPending}
            onClick={onClose}
          >
            <X aria-hidden="true" />
          </Button>
        </header>

        <form action={formAction} className="flex min-h-0 flex-1 flex-col">
          <input type="hidden" name="child_id" value={childId} />
          <input type="hidden" name="type" value={eventType} />
          <div className="space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            <Field label="Type d’événement" htmlFor="event-type">
              <select
                id="event-type"
                value={eventType}
                onChange={(event) => setEventType(event.target.value as EventType)}
                className={fieldClassName}
              >
                {eventTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            {eventType === "repas" && (
              <>
                <Field label="Moment" htmlFor="meal-moment">
                  <select id="meal-moment" name="meal_moment" required className={fieldClassName}>
                    <option value="">Choisir un moment</option>
                    <option value="matin">Matin</option>
                    <option value="midi">Midi</option>
                    <option value="gouter">Goûter</option>
                  </select>
                </Field>
                <Field label="Appétit" htmlFor="meal-quality">
                  <select
                    id="meal-quality"
                    name="meal_quality"
                    required
                    className={fieldClassName}
                  >
                    <option value="">Choisir une quantité consommée</option>
                    <option value="tout">Tout</option>
                    <option value="moitie">La moitié</option>
                    <option value="peu">Peu</option>
                    <option value="rien">Rien</option>
                  </select>
                </Field>
                <NoteField />
              </>
            )}

            {eventType === "sieste" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Début" htmlFor="nap-start">
                    <Input
                      id="nap-start"
                      name="nap_start"
                      type="time"
                      required
                      value={napStart}
                      onChange={(event) => setNapStart(event.target.value)}
                    />
                  </Field>
                  <Field label="Fin" htmlFor="nap-end">
                    <Input
                      id="nap-end"
                      name="nap_end"
                      type="time"
                      required
                      min={napStart || undefined}
                      value={napEnd}
                      onChange={(event) => setNapEnd(event.target.value)}
                    />
                  </Field>
                </div>
                <p aria-live="polite" className="text-sm text-muted-foreground">
                  {napDuration === null
                    ? "La durée s’affichera quand les heures seront valides."
                    : `Durée : ${Math.floor(napDuration / 60)} h ${String(napDuration % 60).padStart(2, "0")}`}
                </p>
                <Field label="Qualité de la sieste" htmlFor="nap-quality">
                  <select id="nap-quality" name="nap_quality" required className={fieldClassName}>
                    <option value="">Choisir la qualité</option>
                    <option value="calme">Calme</option>
                    <option value="agitee">Agitée</option>
                    <option value="reveil_precoce">Réveil précoce</option>
                  </select>
                </Field>
                <NoteField />
              </>
            )}

            {eventType === "activite" && (
              <>
                <Field label="Nom de l’activité" htmlFor="activity-name">
                  <Input id="activity-name" name="activity_name" required maxLength={120} />
                </Field>
                <NoteField />
              </>
            )}

            {eventType === "medicament" && (
              <>
                <Field label="Nom du médicament" htmlFor="medication-name">
                  <Input id="medication-name" name="medication_name" required maxLength={120} />
                </Field>
                <Field label="Dose prescrite" htmlFor="medication-dose">
                  <Input id="medication-dose" name="medication_dose" required maxLength={120} />
                </Field>
                <Field label="Heure d’administration" htmlFor="medication-time">
                  <Input id="medication-time" name="medication_time" type="time" required />
                </Field>
                <label className="flex items-start gap-3 rounded-xl border bg-card p-4 text-sm">
                  <input
                    type="checkbox"
                    name="authorization_confirmed"
                    checked={authorizationConfirmed}
                    disabled={!medicationAuthorized}
                    onChange={(event) => setAuthorizationConfirmed(event.target.checked)}
                    className="mt-0.5 size-4 accent-primary"
                  />
                  <span>
                    <span className="block font-medium">
                      Autorisation parentale confirmée
                    </span>
                    <span className="mt-1 block text-muted-foreground">
                      {medicationAuthorized
                        ? "Confirmez avoir vérifié l’autorisation avant l’administration."
                        : "Aucune autorisation parentale n’est enregistrée pour cet enfant."}
                    </span>
                  </span>
                </label>
                <NoteField />
              </>
            )}

            {eventType === "incident" && (
              <>
                <Field label="Type d’incident" htmlFor="incident-type">
                  <select
                    id="incident-type"
                    name="incident_type"
                    required
                    className={fieldClassName}
                  >
                    <option value="">Choisir un type</option>
                    <option value="chute">Chute</option>
                    <option value="morsure">Morsure</option>
                    <option value="fievre">Fièvre</option>
                    <option value="autre">Autre</option>
                  </select>
                </Field>
                <Field label="Gravité" htmlFor="incident-severity">
                  <select
                    id="incident-severity"
                    name="incident_severity"
                    required
                    className={fieldClassName}
                  >
                    <option value="">Choisir la gravité</option>
                    <option value="leger">Léger</option>
                    <option value="modere">Modéré</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </Field>
                <NoteField />
              </>
            )}

            {state.error && (
              <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {state.status === 403 ? "403 — " : ""}
                {state.error}
              </p>
            )}
          </div>

          <footer className="flex flex-col-reverse gap-3 border-t bg-card px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={
                isPending || (eventType === "medicament" && !medicationReady)
              }
            >
              {isPending ? "Enregistrement…" : "Enregistrer"}
            </Button>
          </footer>
        </form>
      </section>
    </div>
  )
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  )
}

function NoteField() {
  return (
    <Field label="Note (facultative)" htmlFor="event-note">
      <textarea
        id="event-note"
        name="note"
        rows={3}
        maxLength={1000}
        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </Field>
  )
}
