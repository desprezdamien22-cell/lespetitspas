# Cahier de recette : Les Petits Pas (MVP)

Recette menée sur l'environnement **staging** (base `lespetitspas`, jeu de test `sql/seed.sql`), puis contrôle de la **production** (base `lespetitspas-prod`, structure seule).

**Comptes de test** (alias d'une même adresse Gmail) :

| Compte | Rôle | Enfants rattachés |
| --- | --- | --- |
| `+staff` (Camille Rey) | staff | Tous (30) |
| `+parent1` (Sophie Martin) | parent | Hugo Martin (Bébés), Léa Martin (Grands) |
| `+parent2` (Karim Roux) | parent | Jade Roux (Moyens) |

**Statuts** : OK = résultat conforme · KO = non conforme (voir `bugs.md`) · À exécuter = pas encore joué.
**Auto** = cas couvert par un test Playwright (`tests/e2e/`).

## 1. Authentification et rôles

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-01 | Refuser des identifiants invalides (US-04) | Déconnecté | 1. Ouvrir /login 2. Saisir l'email staff et un mauvais mot de passe 3. Se connecter | Message « Email ou mot de passe incorrect », pas d'accès | Conforme | OK (Auto) |
| CR-02 | Connecter le staff et le rediriger (US-04, US-05) | Compte staff | 1. Se connecter en staff | Arrivée sur /staff avec la liste des 30 enfants | Conforme | OK (Auto) |
| CR-03 | Rediriger un parent vers son espace (US-05) | Compte parent1 | 1. Se connecter en parent1 | Arrivée sur /parent | Conforme | OK |
| CR-04 | Bloquer l'espace staff à un parent (US-05) | Connecté en parent1 | 1. Saisir /staff dans l'adresse | Redirection vers /parent | Conforme | OK |
| CR-05 | Garder la session après rafraîchissement (US-07) | Connecté en staff | 1. Appuyer sur F5 | Toujours connecté sur /staff | Conforme | OK |
| CR-06 | Se déconnecter depuis une page protégée (US-06) | Connecté | 1. Cliquer sur « Se déconnecter » dans la sidebar | Retour sur /login ; /staff renvoie vers /login | Conforme | OK |
| CR-07 | Créer le profil automatiquement (US-08) | Accès Supabase | 1. Créer un utilisateur dans Authentication 2. Lire la table profiles | Une ligne profiles avec role = parent | Conforme (comptes parents et staff de prod) | OK |
| CR-08 | Réinitialiser son mot de passe (US-09) | Compte existant | 1. Cliquer sur « Mot de passe oublié » 2. Suivre le lien reçu | Nouveau mot de passe enregistré | — | À exécuter |

## 2. Données et sécurité

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-09 | Charger le jeu de test (US-12) | schema.sql appliqué en staging | 1. Exécuter seed.sql 2. Ouvrir la table children | 30 enfants, 10 par section ; staff avec role = staff | Conforme | OK |
| CR-10 | Séparer structure et données de test (US-13) | Projet lespetitspas-prod | 1. Ouvrir les tables de la prod | Tables présentes et vides ; seul le compte staff de prod existe | Conforme | OK |
| CR-11 | Bloquer un médicament en base sans autorisation (US-25) | SQL Editor staging | 1. Insérer un événement medicament pour Lina Bernard | Erreur 42501 « Autorisation parentale de medicament absente », aucune ligne écrite | Conforme | OK |
| CR-12 | Isoler parent1 par URL (US-31) | Connecté en parent1 | 1. Ouvrir /parent/children/{id de Jade Roux} | Redirection vers /parent, aucune donnée de Jade | Conforme | OK (Auto) |
| CR-13 | Isoler parent2 (US-29, US-31) | Connecté en parent2 | 1. Ouvrir /parent 2. Ouvrir /parent/children/{id de Léa Martin} | Seule Jade est listée ; redirection vers /parent | Test Playwright ajouté ; blocage à la connexion avec « Email ou mot de passe incorrect » | Bloqué (identifiants E2E) |
| CR-14 | Refuser un message pour l'enfant d'un autre parent (US-32) | Connecté en parent2 | 1. Tenter d'envoyer un message pour Hugo (requête modifiée) | Insertion refusée par l'application et la RLS | Test Playwright ajouté ; non exécuté car la connexion parent2 échoue | Bloqué (identifiants E2E) |

## 3. Vue staff

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-15 | Lister les enfants (US-14, US-18) | Connecté en staff | 1. Ouvrir /staff | 30 cartes : avatar à initiales coloré, prénom, badge de section | Conforme | OK |
| CR-16 | Rechercher et filtrer (US-15) | Connecté en staff | 1. Taper « Léa » 2. Cliquer sur « Bébés » | 1 résultat ; 10 bébés affichés | Conforme | OK |
| CR-17 | Afficher la fiche enfant (US-16, US-17) | Connecté en staff | 1. Ouvrir la fiche de Léa Martin | Allergie « Fruits à coque », autorisation médicament, parent Sophie Martin (mère), messages non lus | Conforme | OK |
| CR-18 | Afficher la timeline du jour (US-19, US-20) | Événements seedés | 1. Consulter la timeline de Léa 2. Changer de date | Tri du plus récent au plus ancien, badge par type, « Saisi par Camille », note de synchronisation | Conforme | OK |
| CR-19 | Saisir un repas (US-21) | Connecté en staff | 1. Ajouter un événement Repas (goûter, tout) | Le repas apparaît en haut de la timeline | Conforme | OK (Auto) |
| CR-20 | Saisir une sieste avec durée (US-22) | Connecté en staff | 1. Ajouter une sieste 13:30–14:45, calme | Affichage « 1 h 15 » | Conforme | OK |
| CR-21 | Saisir activité et incident (US-23, US-24) | Connecté en staff | 1. Ajouter une activité puis un incident | Les deux apparaissent avec leurs champs | Conforme (données seedées et saisies) | OK |
| CR-22 | Bloquer le médicament à l'écran (US-25) | Fiche de Lina Bernard | 1. Choisir Médicament 2. Remplir nom, dose, heure | Case d'autorisation grisée, bouton Enregistrer désactivé, message explicite | Conforme | OK (Auto) |
| CR-23 | Tracer l'auteur et l'heure (US-26) | Événement saisi | 1. Lire la ligne dans la timeline | Heure et prénom de l'auteur renseignés automatiquement | Conforme | OK |
| CR-24 | Lire et traiter un message (US-27, US-28) | Message « nouveau » | 1. Ouvrir /staff/messages 2. Ouvrir le message 3. Cliquer sur « Marquer comme traité » | Nouveau → Lu (read_at) → Traité (processed_at) ; compteur de la sidebar à 0 | Conforme | OK |

## 4. Vue parent et messagerie

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-25 | Lister ses enfants (US-29) | Connecté en parent1 | 1. Ouvrir /parent | Hugo et Léa uniquement, avec le dernier événement du jour | Conforme | OK (Auto) |
| CR-26 | Consulter la timeline (US-30) | Connecté en parent1 | 1. Ouvrir la fiche de Léa | Timeline en lecture seule, « Saisi par Camille », sélecteur de date | Conforme | OK |
| CR-27 | Envoyer un message (US-32, US-33) | Connecté en parent1 | 1. Ouvrir /parent/messages/new 2. Choisir Hugo 3. Écrire et envoyer | Compteur sur 500 caractères ; confirmation ; message « Nouveau » côté staff ; historique parent | Conforme | OK (Auto) |

## 5. Emails (Resend)

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-28 | Inviter un parent (US-34) | Staff, fiche de Jade | 1. Cliquer sur « Envoyer l'invitation » pour Karim Roux | Email « Vous êtes invité à suivre la journée de Jade… », bouton, durée de 24 h, mention RGPD | Conforme | OK |
| CR-29 | Définir son mot de passe depuis le lien (US-34) | Email reçu, navigation privée | 1. Cliquer sur « Définir mon mot de passe » 2. Choisir un mot de passe | Page de définition, puis /parent avec Jade uniquement | Conforme (après correction de B09 et B10) | OK |
| CR-30 | Gérer un lien expiré ou un compte actif (US-35) | Compte déjà actif | 1. Renvoyer l'invitation | Message clair ; lien de redéfinition envoyé | Conforme | OK |
| CR-31 | Notifier l'équipe (US-36) | Parent connecté | 1. Envoyer un message | Email « Nouveau message de Sophie pour Hugo », extrait, lien /staff/messages, aucune donnée médicale | Conforme | OK |
| CR-32 | Gérer une erreur d'envoi (US-37) | Destinataire refusé par Resend | 1. Envoyer une invitation vers un alias + sans redirection | Message d'erreur 403 lisible, interface intacte, erreur journalisée | Conforme | OK |

## 6. Transverse

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-33 | Afficher les états vides (US-38) | Jour sans événement ; prod sans enfant | 1. Choisir une date passée sans événement 2. Ouvrir /staff en prod | « Aucun événement enregistré aujourd'hui » + bouton ; « Aucun enfant inscrit » | Conforme | OK (Auto) |
| CR-34 | État vide parent sans enfant et sans message (US-38) | Parent sans rattachement | 1. Se connecter 2. Ouvrir l'historique des messages | Message invitant à contacter la crèche ; « Vous n'avez pas encore envoyé de message » | Branche sans enfant présente ; vérification E2E du parent 2 et de son historique bloquée par les identifiants invalides | Partiel |
| CR-35 | Gérer une erreur réseau (US-39) | DevTools, mode hors ligne | 1. Couper le réseau 2. Recharger /staff | Message d'erreur et bouton « Réessayer », jamais d'écran blanc | Frontière globale `app/error.tsx` avec bouton Réessayer ; erreur de l'API livres simulée et vérifiée en E2E | Conforme (auto) |
| CR-36 | Utiliser l'app sur 3 largeurs (US-40) | DevTools, mode appareil | 1. Afficher les espaces staff et parent en 375 px, 768 px et 1280 px | Barre basse sur mobile, sidebar sur desktop, rien de coupé | Staff et parent, pages accueil, fiche enfant, messages et nouveau message : 375 px barre basse ; 768/1280 px sidebar ; aucun débordement horizontal | Conforme (auto) |

## 7. Production

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-37 | Déployer par Pull Request (US-44) | CI verte sur staging | 1. Ouvrir une PR staging → main 2. Attendre les vérifications 3. Fusionner | 4 vérifications vertes ; déploiement Production automatique | Conforme | OK |
| CR-38 | Se connecter en production | Compte staff de prod | 1. Se connecter sur https://lespetitspas-five.vercel.app | Arrivée sur /staff, état « Aucun enfant inscrit » | Conforme | OK |

## 8. Fonctionnalité bonus : livre du soir (US-46)

| ID | Objectif | Prérequis | Étapes | Résultat attendu | Résultat obtenu | Statut |
| --- | --- | --- | --- | --- | --- | --- |
| CR-39 | Proposer des livres adaptés (Open Library) | Staff, fiche de Léa Martin (Grands) | 1. Ouvrir la fiche 2. Lire le bloc « Livre du soir » | 3 livres sur le thème « Histoires du soir », avec couverture, titre, auteur | Conforme (3 propositions) | OK |
| CR-40 | Gérer une donnée manquante | Livre sans couverture ou sans auteur | 1. Lire les propositions | Couverture de remplacement « indisponible », mention « Auteur non renseigné » | Conforme | OK |
| CR-41 | Enregistrer le choix du staff | Staff, fiche de Léa | 1. Cliquer sur « Choisir pour ce soir » sur « 365 histoires du soir » | Message « Le livre est choisi pour ce soir », ligne créée dans evening_books | Conforme | OK |
| CR-42 | Afficher le livre côté parent | Parent1, fiche de Léa | 1. Ouvrir /parent/children/{Léa} | Carte « Ce soir, on lit… » avec « 365 histoires du soir » | Conforme | OK |
| CR-43 | Afficher l'état « aucun livre choisi » | Parent1, fiche de Hugo | 1. Ouvrir /parent/children/{Hugo} | Message « Aucun livre n'a encore été choisi pour ce soir » | Conforme | OK |
| CR-44 | Gérer l'API indisponible ou trop lente | API simulée en panne (Playwright `page.route`) | 1. Ouvrir la fiche d'un enfant | Message d'erreur clair et bouton Réessayer, pas d'écran blanc | Conforme | OK (Auto) |

## Synthèse

| Statut | Nombre |
| --- | --- |
| OK | 38 |
| KO | 0 |
| À exécuter | 6 |
| **Total** | **44** |
