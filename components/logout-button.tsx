"use client"

import { useActionState } from "react"
import { Button } from "@/components/ui/button"
import { logout, type LogoutState } from "@/lib/actions/auth"

const initialState: LogoutState = { error: "" }

export function LogoutButton() {
  const [state, formAction, pending] = useActionState(logout, initialState)

  return (
    <form action={formAction} className="flex flex-col items-center gap-3">
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Déconnexion…" : "Se déconnecter"}
      </Button>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
    </form>
  )
}
