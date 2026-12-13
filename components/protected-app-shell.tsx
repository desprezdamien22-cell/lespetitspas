import Link from "next/link"
import { Baby, UsersRound } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"

export function ProtectedAppShell({
  role,
  children,
}: {
  role: "staff" | "parent"
  children: React.ReactNode
}) {
  const isStaff = role === "staff"
  const homeHref = isStaff ? "/staff" : "/parent"
  const navigationLabel = isStaff ? "Enfants" : "Accueil"
  const NavigationIcon = isStaff ? UsersRound : Baby

  return (
    <div className="flex min-h-0 flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar px-5 py-6 md:flex">
        <Link href={homeHref} className="mb-8 text-xl font-bold text-foreground">
          Les Petits Pas
        </Link>
        <nav aria-label="Navigation principale" className="flex-1">
          <Link
            href={homeHref}
            className="flex items-center gap-3 rounded-xl bg-sidebar-accent px-3 py-3 text-sm font-semibold text-sidebar-accent-foreground"
          >
            <NavigationIcon aria-hidden="true" className="size-5 text-primary" />
            {navigationLabel}
          </Link>
        </nav>
        <LogoutButton />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 sm:px-6 md:hidden">
          <Link href={homeHref} className="font-heading text-lg font-bold">
            Les Petits Pas
          </Link>
          <LogoutButton />
        </header>
        <div className="flex-1 pb-20 md:pb-0">{children}</div>
      </div>

      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-10 border-t bg-card px-4 py-2 md:hidden"
      >
        <Link
          href={homeHref}
          aria-current="page"
          className="flex flex-col items-center gap-1 py-1 text-xs font-semibold text-foreground"
        >
          <NavigationIcon aria-hidden="true" className="size-5 text-primary" />
          {navigationLabel}
        </Link>
      </nav>
    </div>
  )
}
