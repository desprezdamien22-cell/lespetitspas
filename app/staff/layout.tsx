import type { ReactNode } from "react"
import { Suspense } from "react"
import { ProtectedAppShell } from "@/components/protected-app-shell"
import { DataError } from "@/components/data-error"
import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"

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
  const supabase = await createClient()
  const { count, error } = await supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("status", "nouveau")

  return (
    <ProtectedAppShell role="staff" newMessageCount={error ? undefined : count ?? 0}>
      {error && (
        <div className="px-4 pt-4 sm:px-6 lg:px-8">
          <DataError message="Le nombre de nouveaux messages n’a pas pu être chargé." />
        </div>
      )}
      {children}
    </ProtectedAppShell>
  )
}
