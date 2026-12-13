import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, HeartPulse, MessageCircle, Pill, UsersRound } from "lucide-react"
import { ChildAvatar } from "@/components/child-avatar"
import { DataError } from "@/components/data-error"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

type ChildRecord = {
  id: string
  first_name: string
  last_name: string
  section: "bebes" | "moyens" | "grands"
  photo_url: string | null
  allergies: string | null
  medication_authorized: boolean
}

type ParentRecord = {
  first_name: string | null
  last_name: string | null
  email: string | null
  relationship: string
}

type RelatedProfile = Pick<ParentRecord, "first_name" | "last_name" | "email">
type FamilyMember = {
  relationship: string
  profiles: RelatedProfile | RelatedProfile[] | null
}

const sectionLabels: Record<ChildRecord["section"], string> = {
  bebes: "Bébés",
  moyens: "Moyens",
  grands: "Grands",
}

const relationshipLabels: Record<string, string> = {
  mere: "Mère",
  pere: "Père",
  tuteur: "Tuteur·rice",
  autre: "Proche",
}

export default async function ChildDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    notFound()
  }

  let supabase: Awaited<ReturnType<typeof createClient>> | null = null
  let child: ChildRecord | null = null
  let childError = false

  try {
    supabase = await createClient()
    const result = await supabase
      .from("children")
      .select("id, first_name, last_name, section, photo_url, allergies, medication_authorized")
      .eq("id", id)
      .maybeSingle()
    child = result.data as ChildRecord | null
    childError = Boolean(result.error)
  } catch {
    childError = true
  }

  if (childError || !supabase) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="La fiche de l’enfant n’a pas pu être chargée. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  if (!child) notFound()

  const summaryResults = await Promise.all([
    supabase
      .from("family_members")
      .select("relationship, profiles(first_name, last_name, email)")
      .eq("child_id", id),
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("child_id", id)
      .eq("status", "nouveau"),
  ]).catch(() => null)

  if (!summaryResults) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="Le résumé de l’enfant n’a pas pu être chargé. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  const [familyResult, unreadResult] = summaryResults

  if (familyResult.error || unreadResult.error) {
    return (
      <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <BackLink />
        <DataError message="Le résumé de l’enfant n’a pas pu être chargé. Vérifiez votre connexion puis réessayez." />
      </main>
    )
  }

  const childRecord = child
  const familyMembers = (familyResult.data ?? []) as FamilyMember[]

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <BackLink />

      <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:p-7">
        <ChildAvatar
          id={childRecord.id}
          firstName={childRecord.first_name}
          lastName={childRecord.last_name}
          photoUrl={childRecord.photo_url}
          size="lg"
        />
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">
            {sectionLabels[childRecord.section]}
          </p>
          <h1 className="text-2xl font-semibold md:text-3xl">
            {childRecord.first_name} {childRecord.last_name}
          </h1>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <HeartPulse aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Allergies</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {childRecord.allergies?.trim() || "Aucune allergie renseignée"}
          </p>
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Pill aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Médicaments</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {childRecord.medication_authorized
              ? "Autorisation parentale enregistrée"
              : "Aucune autorisation parentale"}
          </p>
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <UsersRound aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Parents rattachés</h2>
          </div>
          {familyMembers.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun parent rattaché</p>
          ) : (
            <ul className="space-y-3">
              {familyMembers.map((member, index) => {
                const profile = Array.isArray(member.profiles)
                  ? member.profiles[0]
                  : member.profiles
                const name = [profile?.first_name, profile?.last_name]
                  .filter(Boolean)
                  .join(" ")

                return (
                  <li
                    key={`${member.relationship}-${profile?.email ?? index}`}
                    className="text-sm"
                  >
                    <span className="font-medium">
                      {name || profile?.email || "Parent"}
                    </span>
                    <span className="ml-2 text-muted-foreground">
                      {relationshipLabels[member.relationship] ?? "Proche"}
                    </span>
                    {name && profile?.email && (
                      <span className="block text-muted-foreground">{profile.email}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </article>

        <article className="rounded-xl border bg-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageCircle aria-hidden="true" className="size-5 text-primary" />
            <h2 className="font-semibold">Messages non lus</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {unreadResult.count ?? 0} message{unreadResult.count === 1 ? "" : "s"} à traiter
          </p>
        </article>
      </section>
    </main>
  )
}

function BackLink() {
  return (
    <Button asChild variant="ghost" className="-ml-2">
      <Link href="/staff">
        <ArrowLeft aria-hidden="true" />
        Retour aux enfants
      </Link>
    </Button>
  )
}
