# Configuration des emails

- Définir `NEXT_PUBLIC_APP_URL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL` et `SUPABASE_SERVICE_ROLE_KEY` dans l’environnement serveur. La clé de service reste exclusivement côté serveur.
- Vérifier le domaine expéditeur dans Resend avant d’utiliser une adresse personnalisée.
- Dans Supabase Auth, régler **Email OTP expiry** à `86400` secondes pour que les liens générés expirent après 24 heures. La page de définition du mot de passe vérifie également `family_members.invited_at`.
- Pour tester les envois avec le domaine `onboarding@resend.dev`, définir optionnellement `RESEND_TEST_RECIPIENT` avec une adresse autorisée par le mode test Resend. Toutes les invitations et notifications staff seront alors envoyées à cette adresse au lieu du destinataire réel ; l’objet commencera par `[Test → adresse réelle]` pour identifier le destinataire prévu. Sans cette variable, l’envoi utilise le destinataire normal.
