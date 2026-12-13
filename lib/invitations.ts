export const INVITATION_VALIDITY_MS = 24 * 60 * 60 * 1000

export type InvitationTokenType = "invite" | "recovery"

export function buildInvitationConfirmUrl(
  appUrl: string,
  tokenHash: string,
  type: InvitationTokenType,
  invitationId: string
): string {
  const url = new URL("/auth/confirm", appUrl)
  url.searchParams.set("token_hash", tokenHash)
  url.searchParams.set("type", type)
  url.searchParams.set("next", "/auth/set-password")
  url.searchParams.set("invitation_id", invitationId)
  return url.toString()
}

export function isInvitationExpired(
  invitedAt: string | null,
  now: number = Date.now()
): boolean {
  if (!invitedAt) return true
  const timestamp = new Date(invitedAt).getTime()
  return !Number.isFinite(timestamp) || now < timestamp || now - timestamp >= INVITATION_VALIDITY_MS
}
