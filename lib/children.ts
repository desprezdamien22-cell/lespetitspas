export type ChildSection = "bebes" | "moyens" | "grands"

export type ChildSummary = {
  id: string
  first_name: string
  last_name: string
  section: ChildSection
  photo_url: string | null
}

export type ChildSectionFilter = "all" | ChildSection

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("fr-FR")
    .trim()
}

export function filterChildren(
  children: ChildSummary[],
  query: string,
  section: ChildSectionFilter
): ChildSummary[] {
  const normalizedQuery = normalize(query)
  return children.filter((child) => {
    const matchesName = normalize(`${child.first_name} ${child.last_name}`).includes(
      normalizedQuery
    )
    return matchesName && (section === "all" || child.section === section)
  })
}
