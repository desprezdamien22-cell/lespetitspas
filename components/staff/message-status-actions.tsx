"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  markMessageAsProcessed,
  markMessageAsRead,
} from "@/lib/actions/messages"
import type { MessageStatus } from "@/lib/messages"

export function MessageStatusActions({
  messageId,
  status,
}: {
  messageId: string
  status: MessageStatus
}) {
  const router = useRouter()
  const [readError, setReadError] = useState("")
  const [actionError, setActionError] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (status !== "nouveau") return
    let active = true

    void markMessageAsRead(messageId).then((result) => {
      if (!active) return
      if (result.success) {
        router.refresh()
      } else {
        setReadError(result.error)
      }
    })

    return () => {
      active = false
    }
  }, [messageId, router, status])

  async function handleMarkAsRead() {
    setReadError("")
    const result = await markMessageAsRead(messageId)
    if (result.success) {
      router.refresh()
    } else {
      setReadError(result.error)
    }
  }

  async function handleMarkAsProcessed() {
    setIsProcessing(true)
    setActionError("")
    const result = await markMessageAsProcessed(messageId)
    setIsProcessing(false)
    if (result.success) {
      router.refresh()
    } else {
      setActionError(result.error)
    }
  }

  return (
    <div className="space-y-3">
      {status !== "traite" && (
        <Button
          type="button"
          disabled={isProcessing}
          onClick={handleMarkAsProcessed}
        >
          {isProcessing ? "Mise à jour…" : "Marquer comme traité"}
        </Button>
      )}
      {readError && (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>{readError}</p>
          <Button type="button" variant="outline" onClick={handleMarkAsRead}>
            Réessayer
          </Button>
        </div>
      )}
      {actionError && (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>{actionError}</p>
          <Button type="button" variant="outline" onClick={handleMarkAsProcessed}>
            Réessayer
          </Button>
        </div>
      )}
    </div>
  )
}
