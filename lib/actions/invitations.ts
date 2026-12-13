"use server"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/lib/auth"
import { buildInvitationEmail, sendTransactionalEmail } from "@/lib/email"
import { getAppUrl } from "@/lib/email-url"
import {
  buildInvitationConfirmUrl,
  type InvitationTokenType,
} from "@/lib/invitations"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

export type InvitationState = {
  error: string
  success: string
}

const initialError =
  "L’invitation n’a pas pu être envoyée. Vérifiez la configuration email ou réessayez."
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function reportInvitationFailure(reason: string, statusCode?: number) {
  console.error("[invitation] failed", { reason, statusCode })
}

export async function sendParentInvitation(
  _previousState: InvitationState,
  formData: FormData
): Promise<InvitationState> {
  await requireRole("staff")

  const childId = formData.get("child_id")
  const profileId = formData.get("profile_id")
  if (
    typeof childId !== "string" ||
    !uuidPattern.test(childId) ||
    typeof profileId !== "string" ||
    !uuidPattern.test(profileId)
  ) {
    return { error: "Les informations du parent ou de l’enfant sont invalides.", success: "" }
  }

  try {
    const supabase = await createClient()
    const [membershipResult, profileResult, childResult] = await Promise.all([
      supabase
        .from("family_members")
        .select("child_id, profile_id")
        .eq("child_id", childId)
        .eq("profile_id", profileId)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("id, email, role")
        .eq("id", profileId)
        .maybeSingle(),
      supabase.from("children").select("first_name").eq("id", childId).maybeSingle(),
    ])

    if (membershipResult.error || profileResult.error || childResult.error) {
      reportInvitationFailure("relationship_lookup_failed")
      return { error: initialError, success: "" }
    }
    if (!membershipResult.data || profileResult.data?.role !== "parent") {
      return {
        error: "Ce parent n’est plus rattaché à cet enfant.",
        success: "",
      }
    }
    if (!profileResult.data.email || !childResult.data) {
      return {
        error: "L’adresse email du parent ou l’enfant est introuvable.",
        success: "",
      }
    }

    const admin = createAdminClient()
    const { data: userResult, error: userError } =
      await admin.auth.admin.getUserById(profileId)
    if (userError || !userResult.user) {
      reportInvitationFailure("user_lookup_failed", userError?.status)
      return { error: initialError, success: "" }
    }

    const alreadyActivated = Boolean(
      userResult.user.confirmed_at || userResult.user.last_sign_in_at
    )
    const redirectTo = getAppUrl("/auth/confirm")
    let tokenType: InvitationTokenType = alreadyActivated ? "recovery" : "invite"
    let generated = await admin.auth.admin.generateLink({
      type: tokenType,
      email: profileResult.data.email,
      options: { redirectTo },
    })

    if (generated.error && !alreadyActivated) {
      tokenType = "recovery"
      generated = await admin.auth.admin.generateLink({
        type: tokenType,
        email: profileResult.data.email,
        options: { redirectTo },
      })
    }

    const hashedToken = generated.data.properties?.hashed_token
    if (generated.error || !hashedToken) {
      reportInvitationFailure("link_generation_failed", generated.error?.status)
      return {
        error: alreadyActivated
          ? "Ce compte semble déjà activé, mais le lien de redéfinition n’a pas pu être créé."
          : "Le lien d’invitation a expiré ou n’a pas pu être créé. Vous pouvez réessayer.",
        success: "",
      }
    }

    const actionLink = buildInvitationConfirmUrl(
      getAppUrl("/"),
      hashedToken,
      tokenType,
      childId
    )
    const email = buildInvitationEmail(
      childResult.data.first_name,
      actionLink
    )
    const delivery = await sendTransactionalEmail({
      to: profileResult.data.email,
      ...email,
      event: "parent_invitation",
    })
    if (!delivery.success) {
      return {
        error:
          delivery.statusCode === 403
            ? "Le fournisseur email a refusé l’envoi (403). Vérifiez l’adresse expéditrice dans Resend puis réessayez."
            : initialError,
        success: "",
      }
    }

    const { error: updateError } = await admin
      .from("family_members")
      .update({ invited_at: new Date().toISOString() })
      .eq("child_id", childId)
      .eq("profile_id", profileId)
    if (updateError) {
      reportInvitationFailure("invited_at_update_failed")
      return {
        error:
          "L’email a été envoyé, mais sa date n’a pas pu être enregistrée. Actualisez la page avant de réessayer.",
        success: "",
      }
    }

    revalidatePath(`/staff/children/${childId}`)
    return {
      error: "",
      success: alreadyActivated
        ? "Ce compte est déjà activé. Un lien pour redéfinir son mot de passe a été envoyé à ce parent."
        : "L’invitation a été envoyée à ce parent.",
    }
  } catch {
    reportInvitationFailure("unexpected_error")
    return { error: initialError, success: "" }
  }
}
