import "server-only"

import { Resend } from "resend"
import { getEmailDeliveryDetails } from "@/lib/email-routing"

type EmailContent = {
  to: string
  subject: string
  text: string
  html: string
  event: "parent_invitation" | "new_parent_message"
}

type EmailResult = { success: true } | { success: false; statusCode?: number }

const colors = {
  primary: "#FF8A65",
  background: "#FFF8E1",
  surface: "#FFFFFF",
  text: "#3E2723",
  secondaryText: "#795548",
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }
    return entities[character]
  })
}

function buildEmailHtml(title: string, body: string, cta?: { label: string; href: string }) {
  const button = cta
    ? `<p style="margin:28px 0"><a href="${escapeHtml(cta.href)}" style="display:inline-block;background:${colors.primary};color:${colors.text};padding:14px 22px;border-radius:10px;text-decoration:none;font-weight:700">${escapeHtml(cta.label)}</a></p>`
    : ""

  return `<!doctype html>
<html lang="fr">
  <body style="margin:0;background:${colors.background};font-family:Arial,sans-serif;color:${colors.text}">
    <div style="max-width:600px;margin:0 auto;padding:32px 16px">
      <div style="background:${colors.surface};border:1px solid ${colors.secondaryText};border-radius:18px;padding:32px">
        <p style="margin:0 0 12px;color:${colors.secondaryText};font-weight:700">Les Petits Pas</p>
        <h1 style="font-size:24px;line-height:1.3;margin:0 0 20px">${escapeHtml(title)}</h1>
        ${body}
        ${button}
        <p style="font-size:12px;line-height:1.6;color:${colors.secondaryText};margin-top:32px">Les informations de ce message sont utilisées uniquement pour le suivi de la vie à la crèche, dans le respect de la réglementation sur la protection des données (RGPD). Vous pouvez exercer vos droits auprès de la crèche.</p>
      </div>
    </div>
  </body>
</html>`
}

export function buildInvitationEmail(childFirstName: string, actionLink: string) {
  const title = `Vous êtes invité à suivre la journée de ${childFirstName} sur Les Petits Pas`
  const body =
    "<p style=\"font-size:16px;line-height:1.6\">L’équipe de la crèche vous invite à accéder à votre espace parent pour suivre les nouvelles de votre enfant.</p><p style=\"font-size:14px;line-height:1.6;color:" +
    colors.secondaryText +
    '">Ce lien sécurisé est valable 24 heures. Vous pourrez définir votre mot de passe après l’avoir ouvert.</p>'
  return {
    subject: title,
    text: `${title}\n\nL’équipe de la crèche vous invite à accéder à votre espace parent pour suivre les nouvelles de votre enfant.\n\nCe lien sécurisé est valable 24 heures. Définissez votre mot de passe ici : ${actionLink}\n\nLes informations sont traitées dans le respect du RGPD.`,
    html: buildEmailHtml(title, body, {
      label: "Définir mon mot de passe",
      href: actionLink,
    }),
  }
}

export function buildNewMessageEmail(
  parentFirstName: string,
  childFirstName: string,
  content: string,
  messagesUrl: string
) {
  const subject = `Nouveau message de ${parentFirstName} pour ${childFirstName}`
  const contentCharacters = Array.from(content)
  const excerpt =
    contentCharacters.length > 180
      ? `${contentCharacters.slice(0, 177).join("")}…`
      : content
  const body = `<p style="font-size:16px;line-height:1.6">Un parent vous a envoyé un message au sujet de <strong>${escapeHtml(childFirstName)}</strong>.</p><blockquote style="margin:20px 0;padding:14px 18px;border-left:4px solid ${colors.primary};background:${colors.background};white-space:pre-wrap">${escapeHtml(excerpt)}</blockquote>`

  return {
    subject,
    text: `${subject}\n\n${excerpt}\n\nConsulter les messages : ${messagesUrl}`,
    html: buildEmailHtml(subject, body, {
      label: "Ouvrir les messages",
      href: messagesUrl,
    }),
  }
}

export async function sendTransactionalEmail(content: EmailContent): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM_EMAIL
  if (!apiKey || !from) {
    console.error("[email] delivery failed", {
      event: content.event,
      reason: "configuration_missing",
    })
    return { success: false }
  }

  try {
    const resend = new Resend(apiKey)
    const delivery = getEmailDeliveryDetails(
      content.to,
      content.subject,
      process.env.RESEND_TEST_RECIPIENT
    )
    const { data, error } = await resend.emails.send({
      from,
      to: delivery.to,
      subject: delivery.subject,
      text: content.text,
      html: content.html,
    })

    if (error || !data?.id) {
      const statusCode = error?.statusCode
      console.error("[email] delivery failed", {
        event: content.event,
        statusCode,
        reason: statusCode === 403 ? "provider_forbidden" : "provider_error",
      })
      return { success: false, statusCode: statusCode ?? undefined }
    }

    console.info("[email] delivery succeeded", {
      event: content.event,
      messageId: data.id,
    })
    return { success: true }
  } catch {
    console.error("[email] delivery failed", {
      event: content.event,
      reason: "unexpected_error",
    })
    return { success: false }
  }
}
