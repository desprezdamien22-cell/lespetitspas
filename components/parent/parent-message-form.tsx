"use client"

import Link from "next/link"
import { useActionState, useState } from "react"
import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createParentMessage, type CreateParentMessageState } from "@/lib/actions/parent-messages"
import { getMessageCharacterCount } from "@/lib/messages"

type ChildOption = { id: string; first_name: string; last_name: string }

const initialState: CreateParentMessageState = { error: "", success: false }

export function ParentMessageForm({ childOptions }: { childOptions: ChildOption[] }) {
  const [state, formAction, isPending] = useActionState(createParentMessage, initialState)
  const [content, setContent] = useState("")
  const characterCount = getMessageCharacterCount(content)

  if (childOptions.length === 0) {
    return (
      <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-7">
        <p className="text-sm text-muted-foreground">
          Aucun enfant n’est rattaché à votre compte. Contactez la crèche pour envoyer un message.
        </p>
        <Button asChild variant="outline">
          <Link href="/parent">Retour à l’accueil</Link>
        </Button>
      </section>
    )
  }

  return (
    <form action={formAction} className="space-y-5 rounded-2xl border bg-card p-5 sm:p-7">
      <div className="space-y-2">
        <label htmlFor="child_id" className="text-sm font-medium">
          Enfant concerné
        </label>
        <select
          id="child_id"
          name="child_id"
          required
          className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {childOptions.map((child) => (
            <option key={child.id} value={child.id}>
              {child.first_name} {child.last_name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="content" className="text-sm font-medium">
            Votre message
          </label>
          <span
            aria-live="polite"
            className={`text-xs ${characterCount >= 500 ? "text-destructive" : "text-muted-foreground"}`}
          >
            {characterCount}/500
          </span>
        </div>
        <textarea
          id="content"
          name="content"
          required
          rows={6}
          value={content}
          onChange={(event) => {
            if (getMessageCharacterCount(event.target.value) <= 500) {
              setContent(event.target.value)
            }
          }}
          placeholder="Écrivez votre message à l’équipe…"
          className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm font-medium text-secondary-foreground">
          Votre message a bien été envoyé à l’équipe.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" disabled={isPending || !content.trim()}>
          <Send aria-hidden="true" />
          {isPending ? "Envoi…" : "Envoyer le message"}
        </Button>
        <Button asChild variant="outline">
          <Link href="/parent/messages">Voir mes messages envoyés</Link>
        </Button>
      </div>
    </form>
  )
}
