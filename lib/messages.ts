export type MessageStatus = "nouveau" | "lu" | "traite"

export type MessageStatusDetails = {
  label: string
  className: string
}

export const messageStatusDetails: Record<MessageStatus, MessageStatusDetails> = {
  nouveau: {
    label: "Nouveau",
    className: "bg-accent/70 text-foreground",
  },
  lu: {
    label: "Lu",
    className: "bg-secondary/25 text-foreground",
  },
  traite: {
    label: "Traité",
    className: "bg-muted text-muted-foreground",
  },
}

export function formatMessageDate(value: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(new Date(value))
}
