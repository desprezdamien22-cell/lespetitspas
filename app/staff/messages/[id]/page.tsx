import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, MessageSquare } from "lucide-react"
import { DataError } from "@/components/data-error"
import { MessageStatusActions } from "@/components/staff/message-status-actions"
import { Button } from "@/components/ui/button"
import {
  formatMessageDate,
  messageStatusDetails,
  type MessageStatus,
} from "@/lib/messages"
import { createClient } from "@/lib/supabase/server"

type RelatedProfile = { first_name: string | null; last_name: string | null }
type RelatedChild = { first_name: string; last_name: string }
type StaffMessage = {
  id: string
  content: string
  status: MessageStatus
  created_at: string
  read_at: string | null
  processed_at: string | null
  profiles: RelatedProfile | RelatedProfile[] | null
  children: RelatedChild | RelatedChild[] | null
}

function firstRelation<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

export default async function StaffMessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    notFound()
  }

  let message: StaffMessage | null = null
  let hasError = false

  try {
    const supabase = await createClient()
    const result = await supabase
      .from("messages")
      .select(
        "id, content, status, created_at, read_at, processed_at, profiles!messages_sender_id_fkey(first_name, last_name), children!messages_child_id_fkey(first_name, last_name)"
      )
      .eq("id", id)
      .maybeSingle()
    message = result.data as StaffMessage | null
    hasError = Boolean(result.error)
  } catch {
    hasError = true
  }

  if (hasError) {
    return (
      <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="Ce message n’a pas pu être chargé. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  if (!message) notFound()

  const parent = firstRelation(message.profiles)
  const child = firstRelation(message.children)
  const senderName = [parent?.first_name, parent?.last_name].filter(Boolean).join(" ")
  const status = messageStatusDetails[message.status]

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <BackLink />

      <article className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7">
        <header className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary/15">
                <MessageSquare aria-hidden="true" className="size-5 text-primary" />
              </span>
              <div>
                <h1 className="text-xl font-semibold md:text-2xl">
                  {senderName || "Parent"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Concernant {child ? `${child.first_name} ${child.last_name}` : "un enfant"}
                </p>
              </div>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
              {status.label}
            </span>
          </div>
          <time
            dateTime={message.created_at}
            className="block text-sm text-muted-foreground"
          >
            Reçu le {formatMessageDate(message.created_at)}
          </time>
        </header>

        <p className="whitespace-pre-wrap rounded-xl bg-muted p-4 text-sm leading-7 sm:p-5">
          {message.content}
        </p>

        {message.read_at && (
          <p className="text-xs text-muted-foreground">
            Lu le {formatMessageDate(message.read_at)}
          </p>
        )}
        {message.processed_at && (
          <p className="text-xs text-muted-foreground">
            Traité le {formatMessageDate(message.processed_at)}
          </p>
        )}

        <MessageStatusActions messageId={message.id} status={message.status} />
      </article>
    </main>
  )
}

function BackLink() {
  return (
    <Button asChild variant="ghost" className="-ml-2">
      <Link href="/staff/messages">
        <ArrowLeft aria-hidden="true" />
        Retour aux messages
      </Link>
    </Button>
  )
}
