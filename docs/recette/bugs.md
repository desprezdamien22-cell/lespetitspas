# Suivi des anomalies : Les Petits Pas

13 anomalies relevées pendant le développement et la recette : toutes sont au statut **Corrigé**, dont une par contournement (B08). Aucune anomalie bloquante n'est ouverte à la mise en production.

**Gravité** : Bloquante = un parcours critique est impossible · Majeure = fonctionnalité dégradée ou risque de sécurité · Mineure = gêne visuelle ou de confort.
**Statut** : Nouveau → En cours → Corrigé.

## Synthèse par gravité

| Gravité | Nombre | Corrigé | En cours | Nouveau |
| --- | --- | --- | --- | --- |
| Bloquante | 1 | 1 | 0 | 0 |
| Majeure | 5 | 5 | 0 | 0 |
| Mineure | 7 | 7 | 0 | 0 |
| **Total** | **13** | **13** | **0** | **0** |

## Bloquantes

| ID | Date | Anomalie | Cas de recette | Cause | Correction | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| B09 | 13/12/2026 | Le lien d'invitation affiche « Ce lien n'est pas valide », même neuf et en navigation privée | CR-29 | Supabase renvoyait le jeton après un `#` dans l'adresse, partie jamais transmise au serveur | Lien construit avec `hashed_token` vers `/auth/confirm`, vérifié côté serveur par `verifyOtp` | Corrigé |

## Majeures

| ID | Date | Anomalie | Cas de recette | Cause | Correction | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| B01 | 13/12/2026 | Next.js 16.4.3 signalé comme vulnérable au lancement | — | Version affectée par une faille connue | Mise à jour vers 16.5.1, build et tests rejoués | Corrigé |
| B02 | 13/12/2026 | Pages protégées en erreur « Blocking Route » | CR-15 | `cacheComponents` activé : lecture de session pendant le pré-rendu | `await connection()` + `loading.tsx` sur les pages protégées | Corrigé |
| B08 | 13/12/2026 | Envoi des emails refusé par Resend (403) | CR-28 | L'expéditeur de test `onboarding@resend.dev` refuse les alias `+`, contrairement à la spec | Variable `RESEND_TEST_RECIPIENT` : en local et staging, envoi vers l'adresse du compte avec le vrai destinataire dans l'objet | Corrigé (contournement) |
| B10 | 13/12/2026 | Un utilisateur déjà connecté qui ouvre un lien d'invitation arrive sur /staff | CR-29 | La session existante était conservée | Déconnexion de la session existante avant la vérification du lien | Corrigé |
| B12 | 13/12/2026 | Test Playwright « message parent » en échec dans GitHub Actions | CR-27 | Sélecteur `getByRole('status')` ambigu (indicateur de dev Next.js) | Sélecteur `getByText(...)` précis ; actions GitHub mises à jour | Corrigé |

## Mineures

| ID | Date | Anomalie | Cas de recette | Cause | Correction | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| B03 | 13/12/2026 | Erreur console « value prop without onChange » sur la timeline | CR-18 | Champ de date non contrôlé | Champ contrôlé avec gestion du changement | Corrigé |
| B04 | 13/12/2026 | Badges Médicament et Sieste de la même couleur | CR-18 | Même token de couleur | Une couleur de la charte par type d'événement | Corrigé |
| B05 | 13/12/2026 | Onglet « Enfants » surligné sur la page Messages | CR-24 | Onglet actif non lié à l'adresse | Onglet actif calculé selon la page courante | Corrigé |
| B06 | 13/12/2026 | Indicateur de dev Next.js masquant « Se déconnecter » (local uniquement) | CR-06 | Superposition en bas à gauche | `devIndicators.position = "bottom-right"` | Corrigé |
| B07 | 13/12/2026 | Prénoms des données de test sans accents (« Lea », « Chloe ») | CR-15 | Saisie sans accents dans `seed.sql` | `seed.sql` corrigé et relancé en staging | Corrigé |
| B11 | 13/12/2026 | Connexion staff refusée dans les tests Playwright | CR-02 | Mot de passe du compte de test différent de la configuration | Mot de passe réaligné en base staging | Corrigé |
| B13 | 13/12/2026 | Erreur de lint dans `app/staff/page.tsx`, 2 avertissements dans `lib/actions/auth.ts` | — | Données passées via `children`, paramètres inutilisés | Prop `childRecords`, paramètres retirés | Corrigé |
