# PV de recette : Les Petits Pas (MVP)

| | |
| --- | --- |
| **Projet** | Les Petits Pas : application de suivi quotidien de la crèche |
| **Version recettée** | Branche `main`, déployée le 13/12/2026 |
| **Environnements** | Staging : https://lespetitspas-git-staging-dd-22.vercel.app · Production : https://lespetitspas-five.vercel.app |
| **Recetteur** | Damien Desprez, chef de projet |
| **Références** | `docs/recette/cahierrecette.md` · `docs/recette/bugs.md` · `backlog.md` |

## Décision : GO avec réserves

La mise en production du MVP est prononcée. Tous les parcours critiques sont validés, aucune anomalie n'est ouverte, et la production tourne sur une base vierge de données de test.

## Résultats

| Indicateur | Résultat |
| --- | --- |
| Cas de recette | 44 : 42 OK, 1 partiel, 0 KO, 1 à exécuter |
| Tests unitaires (Vitest) | 26 / 26 réussis |
| Scénarios Playwright | 12 / 12 réussis, rejoués à chaque push (GitHub Actions) |
| Anomalies | 13 relevées : 1 bloquante, 5 majeures, 7 mineures ; 13 corrigées |
| Déploiement | Pull Request `staging` → `main` fusionnée, 4 vérifications vertes |

## Parcours critiques validés

| Parcours | Preuve |
| --- | --- |
| Connexion et redirection par rôle | CR-01 à CR-06, Playwright |
| Isolation des données parent 1 et parent 2 (URL modifiée bloquée, insertion refusée) | CR-12 à CR-14, Playwright |
| Blocage du médicament à l'écran et en base | CR-11, CR-22, Playwright, capture SQL (erreur 42501) |
| Saisie d'événement et timeline | CR-18 à CR-23, Playwright |
| Messagerie parent → équipe avec statuts | CR-24, CR-27, Playwright |
| Emails d'invitation et de notification, sans donnée médicale | CR-28 à CR-32 |
| Séparation des données : prod sans données de test | CR-10, CR-38 |
| Bonus « Livre du soir » : API externe, stockage, cas limites | CR-39 à CR-44, Playwright (API indisponible) |

## Réserves

| ID | Réserve | Impact | Action |
| --- | --- | --- | --- |
| R1 | L'expéditeur de test Resend n'écrit qu'à l'adresse du compte : en production, les vrais parents ne recevraient pas les emails. | Bloquant pour un usage réel, pas pour la démonstration | Vérifier un domaine dans Resend, mettre à jour `RESEND_FROM_EMAIL` |
| R2 | L'invitation est déclenchée par un bouton sur la fiche enfant, et non automatiquement à l'insertion dans `family_members`. | Faible | Webhook Supabase sur `family_members` |
| R3 | Mot de passe oublié (US-09) non testé (CR-08). | Faible | Exécuter CR-08 |
| R4 | L'état « parent sans enfant » (CR-34) n'a pas été joué, faute de compte de test sans rattachement. | Faible | Créer un compte parent sans enfant en staging et exécuter CR-34 |

## Conditions avant l'ouverture aux familles

- [ ] Domaine vérifié dans Resend (R1)
- [ ] Cas CR-08 et CR-34 exécutés et OK (R3, R4)
- [ ] Durée des liens (Email OTP Expiration = 86400 s) vérifiée sur `lespetitspas-prod`

## Signatures

| Rôle | Nom | Date | Signature |
| --- | --- | --- | --- |
| Chef de projet | Damien Desprez | 13/12/2026 | |
| Cliente (directrice de la crèche) | | | |
