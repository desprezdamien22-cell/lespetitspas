// Traduit une erreur Supabase Auth en message explicite pour l'utilisateur.
export function loginErrorMessage(error: { code?: string; status?: number } | null): string {
  if (!error) return ""

  switch (error.code) {
    case "invalid_credentials":
      return "Email ou mot de passe incorrect."
    case "email_not_confirmed":
      return "Votre adresse email n'est pas encore confirmée. Vérifiez votre boîte de réception."
    case "user_banned":
      return "Ce compte est désactivé. Contactez la crèche."
    case "over_request_rate_limit":
      return "Trop de tentatives. Patientez quelques minutes puis réessayez."
  }

  if (error.status === 400) return "Email ou mot de passe incorrect."
  return "Impossible de vous connecter pour le moment. Vérifiez votre connexion puis réessayez."
}
