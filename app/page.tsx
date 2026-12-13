import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentRole } from "@/lib/auth"
import { getRoleHomePath } from "@/lib/auth-routing"

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <p role="status" className="text-sm text-muted-foreground">
            Redirection en cours…
          </p>
        </main>
      }
    >
      <RedirectToRoleSpace />
    </Suspense>
  )
}

async function RedirectToRoleSpace(): Promise<React.ReactNode> {
  const role = await getCurrentRole()
  return redirect(getRoleHomePath(role))
}
