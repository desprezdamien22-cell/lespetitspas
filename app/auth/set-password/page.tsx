import Link from "next/link"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SetPasswordForm } from "@/components/auth/set-password-form"
import { isInvitationExpired } from "@/lib/invitations"
import { createClient } from "@/lib/supabase/server"

const linkErrors: Record<string, string> = {
  expired:
    "Ce lien a expiré ou a déjà été utilisé. Demandez à l’équipe de la crèche de vous renvoyer une invitation.",
  invalid:
    "Ce lien n’est pas valide. Demandez à l’équipe de la crèche de vous renvoyer une invitation.",
}

export default async function SetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; invitation_id?: string }>
}) {
  const search = await searchParams
  const invitationId = search.invitation_id
  const supabase = await createClient()
  const { data: authData, error: authError } = await supabase.auth.getUser()

  if (authError || !authData.user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Définir votre mot de passe</CardTitle>
            <CardDescription>
              {linkErrors[search.error ?? ""] ??
                "Ouvrez le lien reçu par email pour créer votre accès parent."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/login" className="text-sm font-semibold text-primary hover:underline">
              Retour à la connexion
            </Link>
          </CardContent>
        </Card>
      </main>
    )
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .maybeSingle()
  if (profileError || !profile) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 md:py-16">
        <p role="alert" className="text-sm text-destructive">
          Votre profil n’a pas pu être vérifié. Contactez l’équipe de la crèche.
        </p>
      </main>
    )
  }
  if (profile.role !== "parent") redirect("/staff")

  if (!invitationId || !/^[0-9a-f-]{36}$/i.test(invitationId)) {
    return (
      <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Lien d’invitation incomplet</CardTitle>
            <CardDescription>
              Demandez à l’équipe de la crèche de vous renvoyer une invitation.
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    )
  }

  const { data: membership, error: membershipError } = await supabase
    .from("family_members")
    .select("invited_at")
    .eq("profile_id", authData.user.id)
    .eq("child_id", invitationId)
    .maybeSingle()
  if (membershipError || !membership) {
    return (
      <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Invitation introuvable</CardTitle>
            <CardDescription>
              Cette invitation ne correspond pas à un enfant rattaché à votre compte. Contactez la crèche.
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    )
  }

  if (isInvitationExpired(membership.invited_at)) {
    return (
      <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Lien expiré</CardTitle>
            <CardDescription>
              Ce lien est valable 24 heures et a expiré ou a déjà été utilisé. Demandez à l’équipe de la crèche de vous renvoyer une invitation.
            </CardDescription>
          </CardHeader>
        </Card>
      </main>
    )
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Bienvenue chez Les Petits Pas</CardTitle>
          <CardDescription>
            Choisissez un mot de passe pour accéder à votre espace parent.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SetPasswordForm />
        </CardContent>
      </Card>
    </main>
  )
}
