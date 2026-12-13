import { describe, expect, it } from "vitest"
import { getMessageCharacterCount, isValidMessageContent } from "@/lib/messages"

describe("parent message length", () => {
  it("counts Unicode characters instead of UTF-16 code units", () => {
    expect(getMessageCharacterCount("😊")).toBe(1)
  })

  it("accepts messages from 1 through 500 characters", () => {
    expect(isValidMessageContent("Bonjour")).toBe(true)
    expect(isValidMessageContent("a".repeat(500))).toBe(true)
    expect(isValidMessageContent("a".repeat(501))).toBe(false)
  })

  it("rejects empty or whitespace-only messages", () => {
    expect(isValidMessageContent("")).toBe(false)
    expect(isValidMessageContent("   ")).toBe(false)
  })
})
