import { describe, expect, it } from "vitest"
import { getEmailDeliveryDetails } from "@/lib/email-routing"

describe("email test recipient routing", () => {
  it("uses the real recipient and subject when test routing is unset", () => {
    expect(
      getEmailDeliveryDetails("parent@example.com", "Invitation")
    ).toEqual({
      to: "parent@example.com",
      subject: "Invitation",
    })
  })

  it("routes to the test recipient and marks the real destination in the subject", () => {
    expect(
      getEmailDeliveryDetails(
        "parent@example.com",
        "Invitation",
        "staff@example.com"
      )
    ).toEqual({
      to: "staff@example.com",
      subject: "[Test → parent@example.com] Invitation",
    })
  })

  it("treats a blank test recipient as unset", () => {
    expect(
      getEmailDeliveryDetails("staff@example.com", "New message", "  ")
    ).toEqual({
      to: "staff@example.com",
      subject: "New message",
    })
  })
})
