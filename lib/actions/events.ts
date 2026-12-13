"use server"

import { revalidatePath } from "next/cache"
import { medicationAuthorizationFailure } from "@/lib/events"
import { createClient } from "@/lib/supabase/server"

export type EventActionState = {
  error: string
  status?: number
  success?: boolean
}

type EventFormValue = string | null

const enumValues = {
  type: ["repas", "sieste", "activite", "medicament", "incident"],
  meal_moment: ["matin", "midi", "gouter"],
  meal_quality: ["tout", "moitie", "peu", "rien"],
  nap_quality: ["calme", "agitee", "reveil_precoce"],
  incident_type: ["chute", "morsure", "fievre", "autre"],
  incident_severity: ["leger", "modere", "urgent"],
} as const

function readValue(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === "string" ? value.trim() : ""
}

function optionalValue(formData: FormData, name: string): EventFormValue {
  return readValue(formData, name) || null
}

function isOneOf<T extends readonly string[]>(value: string, values: T): value is T[number] {
  return values.some((candidate) => candidate === value)
}

function isTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

function buildEventPayload(
  formData: FormData,
  type: (typeof enumValues.type)[number]
): Record<string, string | null> | null {
  const payload: Record<string, string | null> = {
    type,
    note: optionalValue(formData, "note"),
  }

  switch (type) {
    case "repas": {
      const moment = readValue(formData, "meal_moment")
      const quality = readValue(formData, "meal_quality")
      if (!isOneOf(moment, enumValues.meal_moment) || !isOneOf(quality, enumValues.meal_quality)) {
        return null
      }
      payload.meal_moment = moment
      payload.meal_quality = quality
      break
    }
    case "sieste": {
      const start = readValue(formData, "nap_start")
      const end = readValue(formData, "nap_end")
      const quality = readValue(formData, "nap_quality")
      if (!isTime(start) || !isTime(end) || end <= start || !isOneOf(quality, enumValues.nap_quality)) {
        return null
      }
      payload.nap_start = start
      payload.nap_end = end
      payload.nap_quality = quality
      break
    }
    case "activite": {
      const activityName = readValue(formData, "activity_name")
      if (!activityName) return null
      payload.activity_name = activityName
      break
    }
    case "medicament": {
      const name = readValue(formData, "medication_name")
      const dose = readValue(formData, "medication_dose")
      const time = readValue(formData, "medication_time")
      if (!name || !dose || !isTime(time)) return null
      payload.medication_name = name
      payload.medication_dose = dose
      payload.medication_time = time
      break
    }
    case "incident": {
      const incidentType = readValue(formData, "incident_type")
      const severity = readValue(formData, "incident_severity")
      if (
        !isOneOf(incidentType, enumValues.incident_type) ||
        !isOneOf(severity, enumValues.incident_severity)
      ) {
        return null
      }
      payload.incident_type = incidentType
      payload.incident_severity = severity
      break
    }
  }

  return payload
}

export async function insertEvent(
  _previousState: EventActionState,
  formData: FormData
): Promise<EventActionState> {
  const childId = readValue(formData, "child_id")
  const eventType = readValue(formData, "type")
  if (!childId || !isOneOf(eventType, enumValues.type)) {
    return { error: "Les informations de l’événement sont invalides.", status: 400 }
  }

  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return { error: "Votre session a expiré. Reconnectez-vous.", status: 401 }
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle()

    if (profileError) {
      return { error: "Impossible de vérifier vos droits. Réessayez.", status: 500 }
    }
    if (profile?.role !== "staff") {
      return { error: "Seul un membre de l’équipe peut ajouter un événement.", status: 403 }
    }

    if (eventType === "medicament") {
      const { data: child, error: childError } = await supabase
        .from("children")
        .select("medication_authorized")
        .eq("id", childId)
        .maybeSingle()

      if (childError) {
        return { error: "Impossible de vérifier l’autorisation parentale. Réessayez.", status: 500 }
      }
      if (!child) {
        return { error: "Enfant introuvable.", status: 404 }
      }
      const authorizationFailure = medicationAuthorizationFailure(child.medication_authorized)
      if (authorizationFailure) return authorizationFailure
      if (formData.get("authorization_confirmed") !== "on") {
        return {
          error: "Confirmez l’autorisation parentale avant d’enregistrer le médicament.",
          status: 403,
        }
      }
    }

    const payload = buildEventPayload(formData, eventType)
    if (!payload) {
      return { error: "Certains champs sont manquants ou invalides.", status: 400 }
    }

    const { error: insertError } = await supabase.from("events").insert({
      ...payload,
      child_id: childId,
      author_id: user.id,
    })

    if (insertError) {
      if (insertError.code === "42501") {
        return {
          error: "L’autorisation parentale est absente. Aucun événement n’a été enregistré.",
          status: 403,
        }
      }
      return { error: "L’événement n’a pas pu être enregistré. Vérifiez les champs puis réessayez.", status: 500 }
    }

    revalidatePath(`/staff/children/${childId}`)
    return { error: "", success: true }
  } catch {
    return { error: "Une erreur réseau a empêché l’enregistrement. Réessayez.", status: 500 }
  }
}
