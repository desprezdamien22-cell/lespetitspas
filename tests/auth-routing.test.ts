import { describe, expect, it } from "vitest"
import {
  getRoleHomePath,
  getRoleMismatchRedirect,
  isAuthSessionMissingError,
  isUserRole,
} from "@/lib/auth-routing"

describe("auth routing", () => {
  it("redirige chaque rôle vers son espace", () => {
    expect(getRoleHomePath("staff")).toBe("/staff")
    expect(getRoleHomePath("parent")).toBe("/parent")
  })

  it("redirige un utilisateur vers son espace si le rôle ne correspond pas", () => {
    expect(getRoleMismatchRedirect("staff", "parent")).toBe("/parent")
    expect(getRoleMismatchRedirect("parent", "staff")).toBe("/staff")
  })

  it("ne redirige pas lorsque le rôle correspond et rejette les rôles inconnus", () => {
    expect(getRoleMismatchRedirect("staff", "staff")).toBeNull()
    expect(isUserRole("staff")).toBe(true)
    expect(isUserRole("parent")).toBe(true)
    expect(isUserRole("admin")).toBe(false)
    expect(isUserRole(null)).toBe(false)
    expect(isAuthSessionMissingError({ name: "AuthSessionMissingError" })).toBe(true)
    expect(isAuthSessionMissingError({ name: "AuthApiError" })).toBe(false)
    expect(isAuthSessionMissingError(null)).toBe(false)
  })
})
