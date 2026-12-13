const avatarColorCount = 3

export function getChildInitials(firstName: string, lastName: string): string {
  const first = firstName.trim().charAt(0)
  const last = lastName.trim().charAt(0)
  return `${first}${last}`.toLocaleUpperCase("fr-FR") || "?"
}

export function getChildAvatarColorIndex(id: string): number {
  let hash = 0
  for (const character of id) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0
  }
  return hash % avatarColorCount
}
