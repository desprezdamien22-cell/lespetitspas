export type EventType = "repas" | "sieste" | "activite" | "medicament" | "incident"

export function calculateNapDuration(start: string, end: string): number | null {
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/
  const startMatch = timePattern.exec(start)
  const endMatch = timePattern.exec(end)
  if (!startMatch || !endMatch) return null

  const startMinutes = Number(startMatch[1]) * 60 + Number(startMatch[2])
  const endMinutes = Number(endMatch[1]) * 60 + Number(endMatch[2])
  if (endMinutes <= startMinutes) return null

  return endMinutes - startMinutes
}

export function canSubmitMedication(
  medicationAuthorized: boolean,
  authorizationConfirmed: boolean
): boolean {
  return medicationAuthorized && authorizationConfirmed
}

export function medicationAuthorizationFailure(
  medicationAuthorized: boolean
): { error: string; status: 403 } | null {
  if (medicationAuthorized) return null
  return {
    error: "Aucune autorisation parentale n’est enregistrée : ce médicament ne peut pas être saisi.",
    status: 403,
  }
}

export function getParisDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date)
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

export function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function parisMidnightUtc(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number)
  const targetUtc = Date.UTC(year, month - 1, day)
  let guess = targetUtc

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Paris",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(guess))
    const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
    const representedAsUtc = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute),
      Number(values.second)
    )
    guess += targetUtc - representedAsUtc
  }

  return new Date(guess)
}

export function getParisDayRange(dateKey: string): { start: string; end: string } | null {
  if (!isDateKey(dateKey)) return null
  const nextDate = new Date(`${dateKey}T00:00:00.000Z`)
  nextDate.setUTCDate(nextDate.getUTCDate() + 1)
  const nextDateKey = nextDate.toISOString().slice(0, 10)

  return {
    start: parisMidnightUtc(dateKey).toISOString(),
    end: parisMidnightUtc(nextDateKey).toISOString(),
  }
}

export function formatParisTime(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Europe/Paris",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}
