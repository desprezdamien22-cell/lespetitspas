import { describe, expect, it } from "vitest"
import {
  calculateNapDuration,
  canSubmitMedication,
  getParisDayRange,
  getParisDateKey,
  isDateKey,
  medicationAuthorizationFailure,
} from "@/lib/events"

describe("saisie sécurisée des événements", () => {
  it("bloque le médicament sans autorisation ou confirmation", () => {
    expect(canSubmitMedication(false, false)).toBe(false)
    expect(canSubmitMedication(false, true)).toBe(false)
    expect(canSubmitMedication(true, false)).toBe(false)
    expect(canSubmitMedication(true, true)).toBe(true)
    expect(medicationAuthorizationFailure(false)).toEqual({
      error: "Aucune autorisation parentale n’est enregistrée : ce médicament ne peut pas être saisi.",
      status: 403,
    })
    expect(medicationAuthorizationFailure(true)).toBeNull()
  })

  it("calcule la durée de sieste et rejette les heures invalides", () => {
    expect(calculateNapDuration("10:15", "11:20")).toBe(65)
    expect(calculateNapDuration("13:00", "14:40")).toBe(100)
    expect(calculateNapDuration("14:00", "14:00")).toBeNull()
    expect(calculateNapDuration("14:30", "14:00")).toBeNull()
    expect(calculateNapDuration("", "14:00")).toBeNull()
  })

  it("calcule la plage de jour à Paris y compris les changements d’heure", () => {
    expect(getParisDayRange("2026-12-13")).toEqual({
      start: "2026-12-12T23:00:00.000Z",
      end: "2026-12-13T23:00:00.000Z",
    })
    expect(getParisDayRange("2026-03-29")).toEqual({
      start: "2026-03-28T23:00:00.000Z",
      end: "2026-03-29T22:00:00.000Z",
    })
    expect(getParisDayRange("2026-10-25")).toEqual({
      start: "2026-10-24T22:00:00.000Z",
      end: "2026-10-25T23:00:00.000Z",
    })
    expect(getParisDayRange("2026-02-30")).toBeNull()
    expect(isDateKey("2026-12-13")).toBe(true)
    expect(isDateKey("invalid")).toBe(false)
    expect(getParisDateKey(new Date("2026-12-12T23:30:00.000Z"))).toBe("2026-12-13")
  })
})
