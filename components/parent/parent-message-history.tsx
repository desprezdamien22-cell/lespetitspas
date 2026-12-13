import Link from "next/link"
import { MessageSquare } from "lucide-react"
import { messageStatusDetails, type MessageStatus } from "@/lib/messages"
import { formatMessageDate } from "@/lib/messages"

export type ParentMessage = {
  id: string
  content: string
  status: MessageStatus
  created_at: string
  children: { first_name: string; last_name: string } | { first_name: string; last_name: string }[] | null
}

function firstRelation<T>(value: T | T[] | null): T | null {
  return Array.isArray(value) ? value[0] ?? null : value
}

export function ParentMessageHistory({ messages }: { messages: ParentMessage[] }) {
  if (messages.length === 0) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
        <MessageSquare aria-hidden="true" className="size-9 text-primary" />
        <h2 className="font-semibold">Vous n&apos;avez pas encore envoyé de message à l&apos;équipe</h2>
        <Link
          href="/parent/messages/new"
          className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Écrire à l’équipe
        </Link>
      </section>
    )
  }

  return (
    <ul className="space-y-3">
      {messages.map((message) => {
        const child = firstRelation(message.children)
        const status = messageStatusDetails[message.status]
        return (
          <li
            key={message.id}
            className="space-y-3 rounded-2xl border bg-card p-4 sm:p-5"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">
                  Pour {child ? `${child.first_name} ${child.last_name}` : "un enfant"}
                </p>
                <time
                  dateTime={message.created_at}
                  className="text-xs text-muted-foreground"
                >
                  {formatMessageDate(message.created_at)}
                </time>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}>
                {status.label}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{message.content}</p>
          </li>
        )
      })}
    </ul>
  )
}
