"use server"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/lib/auth"
import { buildNewMessageEmail, sendTransactionalEmail } from "@/lib/email"
import { getAppUrl } from "@/lib/email-url"
import { isValidMessageContent } from "@/lib/messages"
import { createClient } from "@/lib/supabase/server"

export type CreateParentMessageState = {
  error: string
  success: boolean
}

const initialError =
  "Votre message n’a pas pu être envoyé. Vérifiez votre connexion puis réessayez."
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

async function notifyStaffAboutMessage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  parentId: string,
  childId: string,
  content: string
) {
  const [parentResult, childResult, staffResult] = await Promise.all([
    supabase.from("profiles").select("first_name").eq("id", parentId).maybeSingle(),
    supabase.from("children").select("first_name").eq("id", childId).maybeSingle(),
    supabase.from("profiles").select("email").eq("role", "staff"),
  ])

  if (
    parentResult.error ||
    childResult.error ||
    staffResult.error ||
    !parentResult.data ||
    !childResult.data
  ) {
    console.error("[email] delivery failed", {
      event: "new_parent_message",
      reason: "notification_data_lookup_failed",
    })
    return
  }

  const recipients = [
    ...new Set(
      (staffResult.data ?? [])
        .map((profile) => profile.email?.trim())
        .filter((email): email is string => Boolean(email))
    ),
  ]
  if (recipients.length === 0) {
    console.error("[email] delivery failed", {
      event: "new_parent_message",
      reason: "no_staff_recipients",
    })
    return
  }

  let messagesUrl: string
  try {
    messagesUrl = getAppUrl("/staff/messages")
  } catch {
    console.error("[email] delivery failed", {
      event: "new_parent_message",
      reason: "application_url_missing",
    })
    return
  }

  const email = buildNewMessageEmail(
    parentResult.data.first_name?.trim() || "Un parent",
    childResult.data.first_name,
    content,
    messagesUrl
  )

  await Promise.all(
    recipients.map((to) =>
      sendTransactionalEmail({
        to,
        ...email,
        event: "new_parent_message",
      })
    )
  )
}

export async function createParentMessage(
  _previousState: CreateParentMessageState,
  formData: FormData
): Promise<CreateParentMessageState> {
  await requireRole("parent")

  const childId = formData.get("child_id")
  const content = formData.get("content")
  if (typeof childId !== "string" || !uuidPattern.test(childId)) {
    return { error: "Choisissez un enfant valide.", success: false }
  }
  if (
    typeof content !== "string" ||
    !isValidMessageContent(content)
  ) {
    return {
      error: "Le message doit contenir entre 1 et 500 caractères.",
      success: false,
    }
  }

  try {
    const supabase = await createClient()
    const { data: authData, error: authError } = await supabase.auth.getUser()
    if (authError || !authData.user) {
      return { error: initialError, success: false }
    }

    const membership = await supabase
      .from("family_members")
      .select("child_id")
      .eq("profile_id", authData.user.id)
      .eq("child_id", childId)
      .maybeSingle()
    if (membership.error) return { error: initialError, success: false }
    if (!membership.data) {
      return {
        error: "Vous ne pouvez envoyer un message que pour l’un de vos enfants.",
        success: false,
      }
    }

    const { error: insertError } = await supabase.from("messages").insert({
      child_id: childId,
      sender_id: authData.user.id,
      content: content.trim(),
    })
    if (insertError) return { error: initialError, success: false }

    try {
      await notifyStaffAboutMessage(supabase, authData.user.id, childId, content.trim())
    } catch {
      console.error("[email] delivery failed", {
        event: "new_parent_message",
        reason: "notification_unexpected_error",
      })
    }

    revalidatePath("/parent")
    revalidatePath("/parent/messages")
    revalidatePath("/parent/messages/new")
    revalidatePath("/staff", "layout")
    return { error: "", success: true }
  } catch {
    return { error: initialError, success: false }
  }
}
