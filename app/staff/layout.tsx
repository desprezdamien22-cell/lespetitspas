import type { ReactNode } from "react"
import { Suspense } from "react"
import { LogoutButton } from "@/components/logout-button"
import { requireRole } from "@/lib/auth"

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 md:py-16">
          <p role="status">Chargement de votre espace…</p>
        </main>
      }
    >
      <StaffAccess>{children}</StaffAccess>
    </Suspense>
  )
}

async function StaffAccess({ children }: { children: ReactNode }) {
  await requireRole("staff")
  return (
    <>
      <header className="flex justify-end px-4 py-4 sm:px-6">
        <LogoutButton />
      </header>
      {children}
    </>
  )
}
