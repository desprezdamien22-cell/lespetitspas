export type ChildSection = "bebes" | "moyens" | "grands"

export type EveningBookTheme = {
  label: string
  searchTerms: string
}

export type EveningBook = {
  title: string
  author: string
  coverUrl: string | null
  openLibraryKey: string | null
}

export type EveningBookSelection = EveningBook & {
  id: string
  childId: string
  chosenFor: string
}

type OpenLibraryDocument = {
  key?: unknown
  title?: unknown
  author_name?: unknown
  cover_i?: unknown
  docs?: unknown
}

const eveningBookThemes: Record<ChildSection, EveningBookTheme> = {
  bebes: {
    label: "Livres cartonnés et tout-petits",
    searchTerms: "livres cartonnés tout-petits",
  },
  moyens: {
    label: "Albums illustrés",
    searchTerms: "albums illustrés jeunesse",
  },
  grands: {
    label: "Histoires du soir",
    searchTerms: "histoires du soir enfants",
  },
}

export function getEveningBookTheme(section: ChildSection): EveningBookTheme {
  return eveningBookThemes[section]
}

function isOpenLibraryDocument(value: unknown): value is OpenLibraryDocument {
  return typeof value === "object" && value !== null
}

export function normalizeOpenLibraryResults(value: unknown, limit = 3): EveningBook[] {
  if (!isOpenLibraryDocument(value) || !Array.isArray(value.docs) || limit < 1) return []

  return value.docs
    .filter(isOpenLibraryDocument)
    .slice(0, limit)
    .map((document) => {
      const title =
        typeof document.title === "string" && document.title.trim()
          ? document.title.trim()
          : "Titre indisponible"
      const authors = Array.isArray(document.author_name)
        ? document.author_name.filter(
            (author): author is string => typeof author === "string" && Boolean(author.trim()),
          )
        : []
      const coverId =
        typeof document.cover_i === "number" && Number.isSafeInteger(document.cover_i)
          ? document.cover_i
          : null
      const openLibraryKey =
        typeof document.key === "string" && document.key.startsWith("/works/")
          ? document.key
          : null

      return {
        title,
        author: authors[0]?.trim() || "Auteur non renseigné",
        coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : null,
        openLibraryKey,
      }
    })
}
