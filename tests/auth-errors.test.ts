import { describe, expect, it } from "vitest"
import { loginErrorMessage } from "@/lib/auth-errors"

describe("loginErrorMessage", () => {
  it("affiche un message explicite si les identifiants sont invalides", () => {
    expect(loginErrorMessage({ code: "invalid_credentials", status: 400 })).toBe(
      "Email ou mot de passe incorrect."
    )
  })

  it("signale un email non confirmé", () => {
    expect(loginErrorMessage({ code: "email_not_confirmed", status: 400 })).toMatch(/confirmée/)
  })

  it("propose de réessayer en cas d'erreur réseau ou serveur", () => {
    expect(loginErrorMessage({})).toMatch(/réessayez/)
    expect(loginErrorMessage({ status: 500 })).toMatch(/réessayez/)
  })

  it("ne renvoie rien sans erreur", () => {
    expect(loginErrorMessage(null)).toBe("")
  })
})
