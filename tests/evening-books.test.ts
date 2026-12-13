import { describe, expect, it } from "vitest"
import { getEveningBookTheme, normalizeOpenLibraryResults } from "@/lib/evening-books"

describe("livre du soir", () => {
  it("choisit le thème associé à la section de l’enfant", () => {
    expect(getEveningBookTheme("bebes")).toEqual({
      label: "Livres cartonnés et tout-petits",
      searchTerms: "livres cartonnés tout-petits",
    })
    expect(getEveningBookTheme("moyens").label).toBe("Albums illustrés")
    expect(getEveningBookTheme("grands").label).toBe("Histoires du soir")
  })

  it("fournit des textes de remplacement quand titre, auteur ou couverture manquent", () => {
    expect(
      normalizeOpenLibraryResults({
        docs: [
          { key: "/works/OL1W", title: " Livre sans auteur " },
          { key: "/works/OL2W", author_name: [" "] },
          { key: "/works/OL3W", title: "Livre complet", author_name: ["Auteur"], cover_i: 42 },
        ],
      }),
    ).toEqual([
      {
        title: "Livre sans auteur",
        author: "Auteur non renseigné",
        coverUrl: null,
        openLibraryKey: "/works/OL1W",
      },
      {
        title: "Titre indisponible",
        author: "Auteur non renseigné",
        coverUrl: null,
        openLibraryKey: "/works/OL2W",
      },
      {
        title: "Livre complet",
        author: "Auteur",
        coverUrl: "https://covers.openlibrary.org/b/id/42-M.jpg",
        openLibraryKey: "/works/OL3W",
      },
    ])
  })

  it("gère les réponses mal formées et limite le nombre de livres", () => {
    expect(normalizeOpenLibraryResults(null)).toEqual([])
    expect(
      normalizeOpenLibraryResults({
        docs: Array.from({ length: 5 }, (_, index) => ({
          key: `/works/OL${index}W`,
          title: `Livre ${index}`,
        })),
      }),
    ).toHaveLength(3)
  })
})
