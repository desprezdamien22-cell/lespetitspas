# Modèle de données : Les Petits Pas

Le modèle compte 6 tables dans le schéma `public` de Supabase, reliées à `auth.users` par la table `profiles`. Le script de structure est `sql/schema.sql`, complété par les migrations de `sql/migrations/` ; les données de test sont dans `sql/seed.sql` (staging uniquement).

## Diagramme

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1 compte = 1 profil (trigger)"
    PROFILES ||--o{ FAMILY_MEMBERS : "parent rattaché"
    CHILDREN ||--o{ FAMILY_MEMBERS : "a 1 ou 2 familles"
    CHILDREN ||--o{ EVENTS : "a des événements"
    PROFILES ||--o{ EVENTS : "auteur (staff)"
    CHILDREN ||--o{ MESSAGES : "concerne"
    PROFILES ||--o{ MESSAGES : "expéditeur (parent)"
    CHILDREN ||--o{ EVENING_BOOKS : "livre choisi pour le soir"
    PROFILES ||--o{ EVENING_BOOKS : "choisi par (staff)"

    AUTH_USERS {
        uuid id PK
        text email
    }
    PROFILES {
        uuid id PK "= auth.users.id"
        text email
        text first_name
        text last_name
        user_role role "staff | parent, défaut parent"
        timestamptz created_at
    }
    CHILDREN {
        uuid id PK
        text first_name
        text last_name
        date birth_date
        section section "bebes | moyens | grands"
        text allergies
        boolean medication_authorized "défaut false"
        text photo_url
        timestamptz created_at
    }
    FAMILY_MEMBERS {
        uuid child_id PK, FK
        uuid profile_id PK, FK
        text relationship "mere | pere | tuteur | autre"
        timestamptz invited_at
        timestamptz created_at
    }
    EVENTS {
        uuid id PK
        uuid child_id FK
        uuid author_id FK
        event_type type "repas | sieste | activite | medicament | incident"
        text note
        timestamptz created_at
        meal_moment meal_moment
        meal_quality meal_quality
        time nap_start
        time nap_end
        nap_quality nap_quality
        integer nap_duration_min "calculée"
        text activity_name
        text medication_name
        text medication_dose
        time medication_time
        incident_type incident_type
        incident_severity incident_severity
    }
    MESSAGES {
        uuid id PK
        uuid child_id FK
        uuid sender_id FK
        text content "1 à 500 caractères"
        message_status status "nouveau | lu | traite"
        timestamptz created_at
        timestamptz read_at
        timestamptz processed_at
    }
    EVENING_BOOKS {
        uuid id PK
        uuid child_id FK
        text title
        text author
        text cover_url
        text openlibrary_key
        uuid chosen_by FK
        date chosen_for
        timestamptz created_at
    }
```

## Tables

| Table | Rôle | Points clés |
| --- | --- | --- |
| `profiles` | Un profil par compte Supabase Auth | Créé par le trigger `on_auth_user_created`, toujours avec le rôle `parent` ; un compte staff est promu en base. Le rôle n'est pas modifiable depuis l'application (droit UPDATE limité à `first_name`, `last_name`). |
| `children` | Les 30 enfants de la crèche | `medication_authorized` porte l'autorisation parentale vérifiée avant tout médicament. Création par script SQL uniquement (pas d'écran dans le MVP). |
| `family_members` | Lien parent ↔ enfant | Clé primaire composée `(child_id, profile_id)` ; un enfant peut avoir une ou deux familles. `invited_at` trace l'envoi de l'invitation Resend. |
| `events` | Timeline (repas, sieste, activité, médicament, incident) | Une seule table, colonnes spécifiques par type, vides sinon. Contraintes `CHECK` par type ; `nap_duration_min` calculée par la base ; `author_id` permet d'afficher le prénom du membre de l'équipe côté parent. |
| `messages` | Messagerie asynchrone parent → équipe | Contenu limité à 500 caractères par la base. Statut `nouveau` → `lu` → `traite`, avec `read_at` et `processed_at`. |
| `evening_books` | Choix quotidien du Livre du soir | Une ligne par enfant et par date via la contrainte unique `(child_id, chosen_for)` ; le staff choisit, le parent rattaché consulte. Migration `001_evening_books.sql`. |

## Choix de conception

- **Une table `events` à colonnes typées plutôt qu'une colonne JSON** : chaque champ a un type contrôlé (énumérations, heures), les contraintes `CHECK` garantissent qu'un événement est complet, et la durée de sieste se calcule en SQL.
- **Énumérations PostgreSQL** pour toutes les listes fermées (rôle, section, types et qualités d'événements, statut de message) : une valeur hors liste est refusée par la base.
- **Double protection du médicament** : la Server Action renvoie 403 si l'autorisation est absente, et le trigger `events_check_medication` refuse l'insertion en base (erreur 42501).

## Sécurité (RLS)

La RLS est activée sur les 6 tables. Deux fonctions `security definer` évitent les boucles entre policies : `is_staff()` et `is_parent_of(child_id)`.

| Table | Lecture | Écriture |
| --- | --- | --- |
| `profiles` | Son propre profil ; le staff lit tout ; tout connecté lit les profils staff (prénom de l'auteur) | UPDATE de son propre profil, prénom et nom uniquement |
| `children` | Staff, ou parent rattaché | INSERT / UPDATE : staff |
| `family_members` | Staff, ou le parent concerné | Aucune depuis l'application (script SQL) |
| `events` | Staff, ou parent rattaché à l'enfant | INSERT : staff, en son nom ; UPDATE : staff |
| `messages` | Staff, ou parent rattaché à l'enfant | INSERT : parent, en son nom, pour un de ses enfants ; UPDATE : staff, statut uniquement |
| `evening_books` | Staff ou parent rattaché à l'enfant | INSERT / UPDATE : staff uniquement |

## Environnements

| Projet Supabase | Environnements | Scripts appliqués |
| --- | --- | --- |
| `lespetitspas` | Local et staging | `schema.sql` + `seed.sql` |
| `lespetitspas-prod` | Production | `schema.sql` uniquement |
