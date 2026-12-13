-- US-46 : selection quotidienne d'un livre du soir pour un enfant.
create table public.evening_books (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  title text not null,
  author text not null,
  cover_url text,
  openlibrary_key text,
  chosen_by uuid not null references public.profiles (id),
  chosen_for date not null,
  created_at timestamptz not null default now(),
  constraint evening_books_one_per_child_day unique (child_id, chosen_for)
);

create index evening_books_chosen_for_idx
  on public.evening_books (chosen_for, child_id);

alter table public.evening_books enable row level security;

grant select, insert, update on public.evening_books to authenticated;

create policy "evening_books_select_staff_or_family"
  on public.evening_books
  for select
  to authenticated
  using (public.is_staff() or public.is_parent_of(child_id));

create policy "evening_books_insert_staff"
  on public.evening_books
  for insert
  to authenticated
  with check (public.is_staff() and chosen_by = auth.uid());

create policy "evening_books_update_staff"
  on public.evening_books
  for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff() and chosen_by = auth.uid());
