"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Baby, MessageSquare, UsersRound } from "lucide-react"
import { LogoutButton } from "@/components/logout-button"

export function ProtectedAppShell({
  role,
  newMessageCount,
  children,
}: {
  role: "staff" | "parent"
  newMessageCount?: number
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isStaff = role === "staff"
  const homeHref = isStaff ? "/staff" : "/parent"
  const navigationLabel = isStaff ? "Enfants" : "Mes enfants"
  const NavigationIcon = isStaff ? UsersRound : Baby
  const MessagesIcon = MessageSquare
  const isHomeActive = isStaff
    ? pathname === "/staff" || pathname.startsWith("/staff/children/")
    : pathname === "/parent" || pathname.startsWith("/parent/children/")
  const isMessagesActive = isStaff
    ? pathname.startsWith("/staff/messages")
    : pathname.startsWith("/parent/messages")

  const navigationLinkClass = (isActive: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground"
        : "text-sidebar-foreground hover:bg-sidebar-accent"
    }`
  const mobileNavigationLinkClass = (isActive: boolean) =>
    `flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
      isActive ? "text-foreground" : "text-muted-foreground"
    }`

  return (
    <div className="flex min-h-0 flex-1 bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r bg-sidebar px-5 py-6 md:flex">
        <Link href={homeHref} className="mb-8 text-xl font-bold text-foreground">
          Les Petits Pas
        </Link>
        <nav aria-label="Navigation principale" className="flex-1">
          <Link
            href={homeHref}
            aria-current={isHomeActive ? "page" : undefined}
            className={navigationLinkClass(isHomeActive)}
          >
            <NavigationIcon aria-hidden="true" className="size-5 text-primary" />
            {navigationLabel}
          </Link>
          <Link
            href={isStaff ? "/staff/messages" : "/parent/messages"}
            aria-current={isMessagesActive ? "page" : undefined}
            className={`mt-2 flex items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${
              isMessagesActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground hover:bg-sidebar-accent"
            }`}
          >
            <span className="flex items-center gap-3">
              <MessagesIcon aria-hidden="true" className="size-5 text-primary" />
              Messages
            </span>
            {isStaff && (
              <span
                aria-label={`${newMessageCount ?? 0} nouveau${newMessageCount === 1 ? "" : "x"} message${newMessageCount === 1 ? "" : "s"}`}
                className="min-w-6 rounded-full bg-primary/20 px-2 py-0.5 text-center text-xs"
              >
                {newMessageCount ?? 0}
              </span>
            )}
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
        className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-around border-t bg-card px-4 py-2 md:hidden"
      >
        <Link
          href={homeHref}
          aria-current={isHomeActive ? "page" : undefined}
          className={mobileNavigationLinkClass(isHomeActive)}
        >
          <NavigationIcon aria-hidden="true" className="size-5 text-primary" />
          {navigationLabel}
        </Link>
        <Link
          href={isStaff ? "/staff/messages" : "/parent/messages"}
          aria-current={isMessagesActive ? "page" : undefined}
          className={mobileNavigationLinkClass(isMessagesActive)}
        >
          <span className="relative">
            <MessagesIcon aria-hidden="true" className="size-5 text-primary" />
            {isStaff && (
              <span className="absolute -right-3 -top-2 min-w-5 rounded-full bg-primary/20 px-1 text-center text-[10px]">
                {newMessageCount ?? 0}
              </span>
            )}
          </span>
          Messages
        </Link>
      </nav>
    </div>
  )
}
