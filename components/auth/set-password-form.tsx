"use client"

import { useActionState } from "react"
import { KeyRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { setParentPassword, type PasswordState } from "@/lib/actions/password"

const initialState: PasswordState = { error: "" }

export function SetPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    setParentPassword,
    initialState
  )

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">
          Nouveau mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="confirmation" className="text-sm font-medium">
          Confirmer le mot de passe
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        <KeyRound aria-hidden="true" />
        {isPending ? "Enregistrement…" : "Définir mon mot de passe"}
      </Button>
    </form>
  )
}
