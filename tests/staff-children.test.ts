import { describe, expect, it } from "vitest"
import { getChildAvatarColorIndex, getChildInitials } from "@/lib/child-avatar"
import { filterChildren, type ChildSummary } from "@/lib/children"

const children: ChildSummary[] = [
  {
    id: "hugo",
    first_name: "Hugo",
    last_name: "Martin",
    section: "bebes",
    photo_url: null,
  },
  {
    id: "lea",
    first_name: "Léa",
    last_name: "Martin",
    section: "grands",
    photo_url: "https://example.test/lea.jpg",
  },
  {
    id: "jade",
    first_name: "Jade",
    last_name: "Roux",
    section: "moyens",
    photo_url: null,
  },
]

describe("filtrage de la liste des enfants", () => {
  it("recherche le prénom et le nom sans tenir compte des accents", () => {
    expect(filterChildren(children, "lea", "all").map((child) => child.id)).toEqual(["lea"])
    expect(filterChildren(children, "martin", "all")).toHaveLength(2)
  })

  it("combine la recherche et le filtre de section", () => {
    expect(filterChildren(children, "", "bebes").map((child) => child.id)).toEqual(["hugo"])
    expect(filterChildren(children, "martin", "grands").map((child) => child.id)).toEqual([
      "lea",
    ])
  })

  it("produit les initiales et une couleur stable à partir de l'identifiant", () => {
    expect(getChildInitials("Élodie", "Martin")).toBe("ÉM")
    expect(getChildInitials("", "")).toBe("?")
    expect(getChildAvatarColorIndex("child-1")).toBe(getChildAvatarColorIndex("child-1"))
    expect(getChildAvatarColorIndex("child-1")).toBeGreaterThanOrEqual(0)
    expect(getChildAvatarColorIndex("child-1")).toBeLessThan(3)
  })
})
