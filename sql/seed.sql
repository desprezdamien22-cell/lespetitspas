-- =====================================================================
-- Les Petits Pas : DONNEES DE TEST (US-12)
-- STAGING UNIQUEMENT (projet lespetitspas). JAMAIS sur lespetitspas-prod.
--
-- Pre-requis : schema.sql deja applique, et ces 3 comptes crees dans
-- Authentication > Users (Add user > Create new user, Auto Confirm coche) :
--   desprezdamien22+staff@gmail.com
--   desprezdamien22+parent1@gmail.com
--   desprezdamien22+parent2@gmail.com
--
-- Le script peut etre relance : il vide d'abord les donnees de test.
-- =====================================================================

do $$
declare
  v_staff   uuid;
  v_parent1 uuid;
  v_parent2 uuid;
  v_hugo    uuid;
  v_lea     uuid;
  v_jade    uuid;
begin
  -- 0. Securite : refuser de tourner si un compte manque
  select id into v_staff   from auth.users where email = 'desprezdamien22+staff@gmail.com';
  select id into v_parent1 from auth.users where email = 'desprezdamien22+parent1@gmail.com';
  select id into v_parent2 from auth.users where email = 'desprezdamien22+parent2@gmail.com';

  if v_staff is null or v_parent1 is null or v_parent2 is null then
    raise exception 'Il manque un compte de test dans Authentication > Users (staff, parent1 ou parent2).';
  end if;

  -- 1. Profils : rattrape les comptes crees avant le trigger, puis fixe noms et roles
  insert into public.profiles (id, email)
  select id, email from auth.users
  on conflict (id) do nothing;

  update public.profiles set first_name = 'Camille', last_name = 'Rey',    role = 'staff'  where id = v_staff;
  update public.profiles set first_name = 'Sophie',  last_name = 'Martin', role = 'parent' where id = v_parent1;
  update public.profiles set first_name = 'Karim',   last_name = 'Roux',   role = 'parent' where id = v_parent2;

  -- 2. Vider les anciennes donnees de test
  delete from public.messages;
  delete from public.events;
  delete from public.family_members;
  delete from public.children;

  -- 3. 30 enfants, 10 par section (ages de 3 mois a 3 ans)
  insert into public.children (first_name, last_name, birth_date, section, allergies, medication_authorized)
  select prenom, nom, current_date - age_jours, section::public.section, allergies, medoc
  from (values
    -- Bebes (3 a 12 mois)
    ('Hugo',    'Martin',    95,  'bebes',  null,            true),
    ('Lina',    'Bernard',   120, 'bebes',  null,            false),
    ('Noe',     'Petit',     145, 'bebes',  'Lait de vache', true),
    ('Alba',    'Durand',    170, 'bebes',  null,            false),
    ('Malo',    'Leroy',     195, 'bebes',  null,            true),
    ('Iris',    'Moreau',    220, 'bebes',  null,            false),
    ('Sacha',   'Simon',     245, 'bebes',  'Oeuf',          true),
    ('Nina',    'Laurent',   270, 'bebes',  null,            false),
    ('Eden',    'Michel',    300, 'bebes',  null,            true),
    ('Lou',     'Garcia',    330, 'bebes',  null,            false),
    -- Moyens (12 a 24 mois)
    ('Jade',    'Roux',      380, 'moyens', 'Arachide',      true),
    ('Gabriel', 'Fournier',  410, 'moyens', null,            false),
    ('Mia',     'Girard',    440, 'moyens', null,            true),
    ('Leon',    'Bonnet',    470, 'moyens', 'Gluten',        false),
    ('Rose',    'Dupont',    500, 'moyens', null,            true),
    ('Arthur',  'Lambert',   530, 'moyens', null,            false),
    ('Zoe',     'Fontaine',  560, 'moyens', null,            true),
    ('Jules',   'Rousseau',  600, 'moyens', 'Kiwi',          false),
    ('Alice',   'Vincent',   640, 'moyens', null,            true),
    ('Paul',    'Muller',    690, 'moyens', null,            false),
    -- Grands (24 a 36 mois)
    ('Lea',     'Martin',    750, 'grands', 'Fruits a coque', true),
    ('Louis',   'Faure',     780, 'grands', null,            false),
    ('Chloe',   'Andre',     810, 'grands', null,            true),
    ('Raphael', 'Mercier',   840, 'grands', null,            false),
    ('Ines',    'Blanc',     870, 'grands', 'Poisson',       true),
    ('Adam',    'Guerin',    900, 'grands', null,            false),
    ('Manon',   'Boyer',     930, 'grands', null,            true),
    ('Tom',     'Garnier',   960, 'grands', null,            false),
    ('Emma',    'Chevalier', 990, 'grands', null,            true),
    ('Nathan',  'Francois',  1020,'grands', null,            false)
  ) as t(prenom, nom, age_jours, section, allergies, medoc);

  select id into v_hugo from public.children where first_name = 'Hugo' and last_name = 'Martin';
  select id into v_lea  from public.children where first_name = 'Lea'  and last_name = 'Martin';
  select id into v_jade from public.children where first_name = 'Jade' and last_name = 'Roux';

  -- 4. Liens familles : parent1 a deux enfants, parent2 en a un
  insert into public.family_members (child_id, profile_id, relationship) values
    (v_hugo, v_parent1, 'mere'),
    (v_lea,  v_parent1, 'mere'),
    (v_jade, v_parent2, 'pere');

  -- 5. Quelques evenements du jour (heure de Paris), saisis par le staff
  insert into public.events (child_id, author_id, type, created_at, meal_moment, meal_quality, note) values
    (v_hugo, v_staff, 'repas', (current_date + time '09:00') at time zone 'Europe/Paris', 'matin', 'tout',   'Biberon termine'),
    (v_lea,  v_staff, 'repas', (current_date + time '12:15') at time zone 'Europe/Paris', 'midi',  'moitie', 'N''a pas aime les carottes'),
    (v_jade, v_staff, 'repas', (current_date + time '12:20') at time zone 'Europe/Paris', 'midi',  'tout',   null);

  insert into public.events (child_id, author_id, type, created_at, nap_start, nap_end, nap_quality) values
    (v_lea,  v_staff, 'sieste', (current_date + time '14:45') at time zone 'Europe/Paris', '13:00', '14:40', 'calme'),
    (v_hugo, v_staff, 'sieste', (current_date + time '11:30') at time zone 'Europe/Paris', '10:15', '11:20', 'reveil_precoce');

  insert into public.events (child_id, author_id, type, created_at, activity_name, note) values
    (v_jade, v_staff, 'activite', (current_date + time '10:30') at time zone 'Europe/Paris', 'Peinture', 'Tres concentree');

  insert into public.events (child_id, author_id, type, created_at, medication_name, medication_dose, medication_time) values
    (v_lea, v_staff, 'medicament', (current_date + time '15:00') at time zone 'Europe/Paris', 'Doliprane', '1 dose-poids', '15:00');

  insert into public.events (child_id, author_id, type, created_at, incident_type, incident_severity, note) values
    (v_lea, v_staff, 'incident', (current_date + time '10:05') at time zone 'Europe/Paris', 'chute', 'leger', 'Petite bosse au front, rien de grave');

  -- 6. Messages de parents (statuts differents)
  insert into public.messages (child_id, sender_id, content, status, created_at, read_at) values
    (v_hugo, v_parent1, 'Bonjour, Hugo a mal dormi cette nuit, il risque d''etre fatigue.', 'nouveau', now() - interval '2 hours', null),
    (v_jade, v_parent2, 'Je viendrai chercher Jade a 16h30 aujourd''hui.', 'lu', now() - interval '5 hours', now() - interval '4 hours');
end;
$$;
