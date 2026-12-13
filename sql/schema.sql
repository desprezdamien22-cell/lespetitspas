-- =====================================================================
-- Les Petits Pas : script de STRUCTURE (US-08, US-10, US-11)
-- A appliquer sur lespetitspas (staging) PUIS sur lespetitspas-prod.
-- Aucune donnee de test ici (voir seed.sql, staging uniquement).
-- A executer une seule fois, sur une base vide, dans le SQL Editor.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Types (listes de valeurs autorisees)
-- ---------------------------------------------------------------------
create type public.user_role         as enum ('staff', 'parent');
create type public.section           as enum ('bebes', 'moyens', 'grands');
create type public.event_type        as enum ('repas', 'sieste', 'activite', 'medicament', 'incident');
create type public.meal_moment       as enum ('matin', 'midi', 'gouter');
create type public.meal_quality      as enum ('tout', 'moitie', 'peu', 'rien');
create type public.nap_quality       as enum ('calme', 'agitee', 'reveil_precoce');
create type public.incident_type     as enum ('chute', 'morsure', 'fievre', 'autre');
create type public.incident_severity as enum ('leger', 'modere', 'urgent');
create type public.message_status    as enum ('nouveau', 'lu', 'traite');

-- ---------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------

-- Un compte Supabase Auth = un profil. Le role est attribue en base.
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  first_name  text,
  last_name   text,
  role        public.user_role not null default 'parent',
  created_at  timestamptz not null default now()
);

create table public.children (
  id                     uuid primary key default gen_random_uuid(),
  first_name             text not null,
  last_name              text not null,
  birth_date             date not null,
  section                public.section not null,
  allergies              text,
  medication_authorized  boolean not null default false,
  photo_url              text,
  created_at             timestamptz not null default now()
);

-- Lien parent <-> enfant (un enfant peut avoir une ou deux familles).
create table public.family_members (
  child_id      uuid not null references public.children (id) on delete cascade,
  profile_id    uuid not null references public.profiles (id) on delete cascade,
  relationship  text not null default 'autre'
                check (relationship in ('mere', 'pere', 'tuteur', 'autre')),
  invited_at    timestamptz,
  created_at    timestamptz not null default now(),
  primary key (child_id, profile_id)
);

-- Timeline : une ligne par evenement, colonnes specifiques par type.
create table public.events (
  id                  uuid primary key default gen_random_uuid(),
  child_id            uuid not null references public.children (id) on delete cascade,
  author_id           uuid not null references public.profiles (id),
  type                public.event_type not null,
  note                text,
  created_at          timestamptz not null default now(),

  -- Repas
  meal_moment         public.meal_moment,
  meal_quality        public.meal_quality,
  -- Sieste
  nap_start           time,
  nap_end             time,
  nap_quality         public.nap_quality,
  nap_duration_min    integer generated always as
                        ((extract(epoch from (nap_end - nap_start)) / 60)::integer) stored,
  -- Activite
  activity_name       text,
  -- Medicament
  medication_name     text,
  medication_dose     text,
  medication_time     time,
  -- Incident
  incident_type       public.incident_type,
  incident_severity   public.incident_severity,

  -- Champs obligatoires selon le type
  constraint repas_complet      check (type <> 'repas'      or (meal_moment is not null and meal_quality is not null)),
  constraint sieste_complete    check (type <> 'sieste'     or (nap_start is not null and nap_end is not null and nap_quality is not null and nap_end > nap_start)),
  constraint activite_complete  check (type <> 'activite'   or activity_name is not null),
  constraint medicament_complet check (type <> 'medicament' or (medication_name is not null and medication_dose is not null and medication_time is not null)),
  constraint incident_complet   check (type <> 'incident'   or (incident_type is not null and incident_severity is not null))
);

create index events_child_created_idx on public.events (child_id, created_at desc);

-- Messagerie asynchrone parent -> equipe.
create table public.messages (
  id            uuid primary key default gen_random_uuid(),
  child_id      uuid not null references public.children (id) on delete cascade,
  sender_id     uuid not null references public.profiles (id) on delete cascade,
  content       text not null check (char_length(content) between 1 and 500),
  status        public.message_status not null default 'nouveau',
  created_at    timestamptz not null default now(),
  read_at       timestamptz,
  processed_at  timestamptz
);

create index messages_created_idx on public.messages (created_at desc);

-- ---------------------------------------------------------------------
-- 3. Triggers
-- ---------------------------------------------------------------------

-- US-08 : creation automatique du profil a chaque inscription.
-- Le role est toujours 'parent' : un compte staff se promeut en base, jamais via l'app.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'first_name',
    new.raw_user_meta_data ->> 'last_name',
    'parent'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Securite supplementaire : la base refuse un medicament
-- si l'autorisation parentale de l'enfant n'est pas a true.
create or replace function public.check_medication_authorized()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.type = 'medicament' and not exists (
    select 1 from public.children
    where id = new.child_id and medication_authorized = true
  ) then
    raise exception 'Autorisation parentale de medicament absente pour cet enfant'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger events_check_medication
  before insert or update on public.events
  for each row execute function public.check_medication_authorized();

-- ---------------------------------------------------------------------
-- 4. Fonctions utilitaires pour la RLS
-- (security definer : evitent les boucles entre policies)
-- ---------------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'staff'
  );
$$;

create or replace function public.is_parent_of(p_child_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.family_members
    where child_id = p_child_id and profile_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------
-- 5. RLS (US-11) : activee sur toutes les tables
-- ---------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.children       enable row level security;
alter table public.family_members enable row level security;
alter table public.events         enable row level security;
alter table public.messages       enable row level security;

-- profiles : chacun lit son profil ; le staff lit tous les profils ;
-- tout connecte lit les profils staff (prenom de l'auteur dans la timeline parent).
create policy "profiles_select" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_staff() or role = 'staff');

create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Le role n'est jamais modifiable depuis l'application.
revoke update on public.profiles from authenticated, anon;
grant update (first_name, last_name) on public.profiles to authenticated;

-- children : staff ou parent rattache en lecture ; staff seul en ecriture.
create policy "children_select" on public.children
  for select to authenticated
  using (public.is_staff() or public.is_parent_of(id));

create policy "children_insert_staff" on public.children
  for insert to authenticated
  with check (public.is_staff());

create policy "children_update_staff" on public.children
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- family_members : staff, ou le parent concerne. Ecriture hors interface (SQL).
create policy "family_members_select" on public.family_members
  for select to authenticated
  using (public.is_staff() or profile_id = auth.uid());

-- events : meme lecture que children ; staff seul en ecriture, en son nom.
create policy "events_select" on public.events
  for select to authenticated
  using (public.is_staff() or public.is_parent_of(child_id));

create policy "events_insert_staff" on public.events
  for insert to authenticated
  with check (public.is_staff() and author_id = auth.uid());

create policy "events_update_staff" on public.events
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- messages : staff ou parent rattache en lecture ;
-- un parent envoie en son nom pour un de ses enfants ; le staff change le statut.
create policy "messages_select" on public.messages
  for select to authenticated
  using (public.is_staff() or public.is_parent_of(child_id));

create policy "messages_insert_parent" on public.messages
  for insert to authenticated
  with check (
    sender_id = auth.uid()
    and public.is_parent_of(child_id)
    and not public.is_staff()
  );

create policy "messages_update_staff" on public.messages
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- Le staff ne peut modifier que le statut d'un message, pas son contenu.
revoke update on public.messages from authenticated, anon;
grant update (status, read_at, processed_at) on public.messages to authenticated;
