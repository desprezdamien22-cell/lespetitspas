"use client"

import { useActionState } from "react"
import { MailPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  sendParentInvitation,
  type InvitationState,
} from "@/lib/actions/invitations"

const initialState: InvitationState = { error: "", success: "" }

export function ParentInvitationButton({
  childId,
  profileId,
  invitedAt,
}: {
  childId: string
  profileId: string
  invitedAt: string | null
}) {
  const [state, formAction, isPending] = useActionState(
    sendParentInvitation,
    initialState
  )

  return (
    <div className="mt-2 space-y-2">
      <form action={formAction}>
        <input type="hidden" name="child_id" value={childId} />
        <input type="hidden" name="profile_id" value={profileId} />
        <Button type="submit" size="sm" variant="outline" disabled={isPending}>
          <MailPlus aria-hidden="true" />
          {isPending
            ? "Envoi…"
            : invitedAt
              ? "Renvoyer l’invitation"
              : "Envoyer l’invitation"}
        </Button>
      </form>
      {state.error && (
        <p role="alert" className="text-xs text-destructive">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-xs text-secondary-foreground">
          {state.success}
        </p>
      )}
    </div>
  )
}
