import { describe, expect, it } from "vitest"
import {
  buildInvitationConfirmUrl,
  INVITATION_VALIDITY_MS,
  isInvitationExpired,
} from "@/lib/invitations"

describe("parent invitation expiry", () => {
  const now = Date.parse("2026-12-13T12:00:00.000Z")

  it("expires after 24 hours", () => {
    expect(
      isInvitationExpired(new Date(now - INVITATION_VALIDITY_MS).toISOString(), now)
    ).toBe(true)
    expect(
      isInvitationExpired(
        new Date(now - INVITATION_VALIDITY_MS + 1).toISOString(),
        now
      )
    ).toBe(false)
  })

  it("treats missing, invalid, and future invitation times as expired", () => {
    expect(isInvitationExpired(null, now)).toBe(true)
    expect(isInvitationExpired("not-a-date", now)).toBe(true)
    expect(isInvitationExpired(new Date(now + 1).toISOString(), now)).toBe(true)
  })
})

describe("parent invitation confirmation URL", () => {
  it("builds the SSR confirmation URL with the hashed token and invite type", () => {
    const url = new URL(
    buildInvitationConfirmUrl(
      "https://creche.example",
      "hashed/token+value",
      "invite",
      "123e4567-e89b-12d3-a456-426614174000"
    )
    )

    expect(url.origin).toBe("https://creche.example")
    expect(url.pathname).toBe("/auth/confirm")
    expect(url.searchParams.get("token_hash")).toBe("hashed/token+value")
    expect(url.searchParams.get("type")).toBe("invite")
    expect(url.searchParams.get("next")).toBe("/auth/set-password")
    expect(url.searchParams.get("invitation_id")).toBe(
    "123e4567-e89b-12d3-a456-426614174000"
    )
  })

  it("supports recovery links for accounts that are already active", () => {
    const url = new URL(
    buildInvitationConfirmUrl(
      "https://creche.example",
      "recovery-token",
      "recovery",
      "123e4567-e89b-12d3-a456-426614174000"
    )
    )

    expect(url.searchParams.get("type")).toBe("recovery")
  })
})
