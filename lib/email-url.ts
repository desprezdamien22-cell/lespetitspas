import "server-only"

export function getAppUrl(path: string): string {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL
  if (!configuredUrl) throw new Error("L’URL publique de l’application n’est pas configurée.")

  const baseUrl = new URL(configuredUrl)
  if (baseUrl.protocol !== "https:" && baseUrl.hostname !== "localhost") {
    throw new Error("L’URL publique de l’application doit utiliser HTTPS.")
  }
  baseUrl.pathname = path.startsWith("/") ? path : `/${path}`
  baseUrl.search = ""
  baseUrl.hash = ""
  return baseUrl.toString()
}
