import Link from "next/link"
import { ArrowRight, MessageSquare } from "lucide-react"
import { DataError } from "@/components/data-error"
import { messageStatusDetails, type MessageStatus } from "@/lib/messages"
import { formatMessageDate } from "@/lib/messages"
import { createClient } from "@/lib/supabase/server"

type RelatedProfile = { first_name: string | null; last_name: string | null }
type RelatedChild = { first_name: string; last_name: string }
type StaffMessage = {
  id: string
  content: string
  status: MessageStatus
  created_at: string
  profiles: RelatedProfile | RelatedProfile[] | null
  children: RelatedChild | RelatedChild[] | null
}

function firstRelation<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

export default async function StaffMessagesPage() {
  let messages: StaffMessage[] = []
  let hasError = false

  try {
    const supabase = await createClient()
    const result = await supabase
      .from("messages")
      .select(
        "id, content, status, created_at, profiles!messages_sender_id_fkey(first_name, last_name), children!messages_child_id_fkey(first_name, last_name)"
      )
      .order("created_at", { ascending: false })
    messages = (result.data ?? []) as StaffMessage[]
    hasError = Boolean(result.error)
  } catch {
    hasError = true
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold md:text-3xl">Messages des parents</h1>
        <p className="text-sm text-muted-foreground">
          Retrouvez les messages reçus, du plus récent au plus ancien.
        </p>
      </header>

      {hasError ? (
        <DataError message="Les messages n’ont pas pu être chargés. Vérifiez votre connexion puis réessayez." />
      ) : messages.length === 0 ? (
        <section className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-12 text-center">
          <MessageSquare aria-hidden="true" className="size-9 text-primary" />
          <h2 className="text-lg font-semibold">Aucun message pour le moment</h2>
          <p className="text-sm text-muted-foreground">
            Les messages envoyés par les parents apparaîtront ici.
          </p>
        </section>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => {
            const parent = firstRelation(message.profiles)
            const child = firstRelation(message.children)
            const status = messageStatusDetails[message.status]
            const parentName = [parent?.first_name, parent?.last_name]
              .filter(Boolean)
              .join(" ")

            return (
              <li key={message.id}>
                <Link
                  href={`/staff/messages/${message.id}`}
                  className="group flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors hover:bg-muted/70 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="font-semibold">{parentName || "Parent"}</p>
                      <span className="text-sm text-muted-foreground">
                        pour {child ? `${child.first_name} ${child.last_name}` : "un enfant"}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                      {message.content}
                    </p>
                    <time
                      dateTime={message.created_at}
                      className="block text-xs text-muted-foreground"
                    >
                      {formatMessageDate(message.created_at)}
                    </time>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
