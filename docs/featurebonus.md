# Fonctionnalité bonus : Livre du soir (US-46)

## Objectif

Permettre à l’équipe de proposer un livre pour la lecture du soir, adapté à la section de l’enfant, puis de le rendre visible à sa famille le jour même.

## API utilisée

Les suggestions proviennent de l’API publique Open Library Search (`https://openlibrary.org/search.json`), sans clé API. La requête est faite exclusivement depuis la route serveur `/api/evening-books/recommendations`; le navigateur ne contacte jamais Open Library.

Le serveur détermine le thème à partir de la section :

- `bebes` : livres cartonnés et tout-petits ;
- `moyens` : albums illustrés ;
- `grands` : histoires du soir.

Une recherche en français (`language=fre`) est tentée en premier. Si elle ne retourne aucun livre, une recherche générale sur le même thème est tentée. Un seul `AbortController` limite la durée totale des appels à Open Library à cinq secondes.

## Écrans et composant

- Staff : sur `/staff/children/[id]`, le bloc « Livre du soir » affiche jusqu’à trois propositions avec couverture, titre et auteur, et permet le choix du jour.
- Parent : sur `/parent/children/[id]`, la carte « Ce soir, on lit… » affiche le livre retenu pour la date courante.
- Composants : `EveningBookPicker`, `EveningBookCover` et `ParentEveningBook` sous `components/evening-books/`.
- L’image de couverture vient du domaine public `covers.openlibrary.org`. Une couverture indisponible est remplacée par un pictogramme et un libellé. Les titres ou auteurs manquants reçoivent un texte de remplacement.

## Stockage et sécurité

Appliquer manuellement `sql/migrations/001_evening_books.sql` dans le SQL Editor Supabase avant d’utiliser la sélection persistante. La migration crée `public.evening_books` avec une contrainte unique sur `(child_id, chosen_for)`, ce qui garantit un seul choix par enfant et par date.

La RLS est activée : staff et parents rattachés peuvent lire les choix ; seuls les membres staff peuvent insérer ou mettre à jour. L’action serveur vérifie aussi le rôle staff, fixe `chosen_by` depuis la session authentifiée et calcule `chosen_for` selon le jour de Paris.

## Cas limites

- Aucun résultat : message explicite et bouton pour relancer la recherche.
- Réponse Open Library en erreur ou indisponible : message d’erreur et bouton « Réessayer ».
- Délai dépassé : message spécifique, avec le même bouton de nouvelle tentative.
- Couverture manquante ou en échec : illustration de remplacement.
- Titre ou auteur manquant : texte de remplacement visible.
- Aucun choix côté parent : « Aucun livre n’a encore été choisi pour ce soir. »
- Migration non appliquée ou erreur de lecture : message non bloquant sur la carte; le reste de la fiche reste accessible.

## Tests

- Vitest : correspondance section/thème, données Open Library manquantes ou mal formées, et limite de trois propositions.
- Playwright : intercepte l’API interne avec `page.route`, simule une indisponibilité Open Library, puis vérifie le message et le bouton de nouvelle tentative.

Lancer les tests avec `pnpm test` et `pnpm test:e2e`.
