import type { Metadata } from "next"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LoginForm } from "./login-form"

export const metadata: Metadata = {
  title: "Connexion · Les Petits Pas",
}

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted px-4 py-8 sm:px-6 md:py-16">
      <Card className="w-full max-w-sm md:max-w-md">
        <CardHeader>
          <CardTitle className="text-xl md:text-2xl">Les Petits Pas</CardTitle>
          <CardDescription>Connectez-vous avec votre email et votre mot de passe.</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  )
}
