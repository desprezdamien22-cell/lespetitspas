"use server"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

export type MessageStatusActionResult =
  | { success: true }
  | { success: false; error: string }

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function invalidMessageId(): MessageStatusActionResult {
  return { success: false, error: "Ce message n’est pas valide." }
}

function updateFailure(): MessageStatusActionResult {
  return {
    success: false,
    error: "Le statut du message n’a pas pu être modifié. Vérifiez votre connexion puis réessayez.",
  }
}

async function revalidateMessageViews(childId: string) {
  revalidatePath("/staff", "layout")
  revalidatePath("/staff/messages")
  revalidatePath("/staff/children/[id]", "page")
  revalidatePath(`/staff/children/${childId}`)
}

export async function markMessageAsRead(
  messageId: string
): Promise<MessageStatusActionResult> {
  await requireRole("staff")
  if (!uuidPattern.test(messageId)) return invalidMessageId()

  try {
    const supabase = await createClient()
    const { data: updated, error: updateError } = await supabase
      .from("messages")
      .update({ status: "lu", read_at: new Date().toISOString() })
      .eq("id", messageId)
      .eq("status", "nouveau")
      .select("child_id")
      .maybeSingle()

    if (updateError) return updateFailure()

    const { data: message, error: readError } = updated
      ? { data: updated, error: null }
      : await supabase
          .from("messages")
          .select("child_id, status")
          .eq("id", messageId)
          .maybeSingle()

    if (readError) return updateFailure()
    if (!message) return { success: false, error: "Ce message est introuvable." }
    if ("status" in message && message.status === "nouveau") return updateFailure()

    await revalidateMessageViews(message.child_id)
    return { success: true }
  } catch {
    return updateFailure()
  }
}

export async function markMessageAsProcessed(
  messageId: string
): Promise<MessageStatusActionResult> {
  await requireRole("staff")
  if (!uuidPattern.test(messageId)) return invalidMessageId()

  try {
    const supabase = await createClient()
    const processedAt = new Date().toISOString()
    const { data: updated, error: updateError } = await supabase
      .from("messages")
      .update({
        status: "traite",
        read_at: processedAt,
        processed_at: processedAt,
      })
      .eq("id", messageId)
      .neq("status", "traite")
      .select("child_id")
      .maybeSingle()

    if (updateError) return updateFailure()

    const { data: message, error: readError } = updated
      ? { data: updated, error: null }
      : await supabase
          .from("messages")
          .select("child_id, status")
          .eq("id", messageId)
          .maybeSingle()

    if (readError) return updateFailure()
    if (!message) return { success: false, error: "Ce message est introuvable." }
    if ("status" in message && message.status !== "traite") return updateFailure()

    await revalidateMessageViews(message.child_id)
    return { success: true }
  } catch {
    return updateFailure()
  }
}
