export type UserRole = "staff" | "parent"

export function isUserRole(role: unknown): role is UserRole {
  return role === "staff" || role === "parent"
}

export function isAuthSessionMissingError(error: { name?: string } | null): boolean {
  return error?.name === "AuthSessionMissingError"
}

export function getRoleHomePath(role: UserRole): string {
  return role === "staff" ? "/staff" : "/parent"
}

export function getRoleMismatchRedirect(
  requiredRole: UserRole,
  currentRole: UserRole
): string | null {
  return requiredRole === currentRole ? null : getRoleHomePath(currentRole)
}
