import type { Metadata } from "next"
import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Connexion · Les Petits Pas",
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
      <Card className="w-full max-w-sm md:max-w-md">
        <CardHeader>
          <CardTitle className="text-xl md:text-2xl">Les Petits Pas</CardTitle>
          <CardDescription>Connectez-vous avec votre email et votre mot de passe.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={null}>
            <LoginRouteError searchParams={searchParams} />
          </Suspense>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  )
}

async function LoginRouteError({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const sessionError = error === "session"
  const profileError = error === "profile"

  return (
    (sessionError || profileError) && (
      <p role="alert" className="mb-4 text-sm text-destructive">
        {sessionError
          ? "Impossible de vérifier votre session. Veuillez réessayer."
          : "Impossible de charger votre profil. Contactez l'équipe de la crèche."}
      </p>
    )
  )
}
