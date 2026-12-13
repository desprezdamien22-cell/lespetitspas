"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Search, UsersRound } from "lucide-react"
import { ChildAvatar } from "@/components/child-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  filterChildren,
  type ChildSectionFilter,
  type ChildSummary,
} from "@/lib/children"

const sections = [
  { value: "all", label: "Tous" },
  { value: "bebes", label: "Bébés" },
  { value: "moyens", label: "Moyens" },
  { value: "grands", label: "Grands" },
] as const

const sectionLabels: Record<ChildSummary["section"], string> = {
  bebes: "Bébés",
  moyens: "Moyens",
  grands: "Grands",
}

const sectionBadgeColors: Record<ChildSummary["section"], string> = {
  bebes: "bg-primary/25 text-foreground",
  moyens: "bg-secondary/25 text-foreground",
  grands: "bg-accent/60 text-foreground",
}

export function ChildrenGrid({ childRecords }: { childRecords: ChildSummary[] }) {
  const [query, setQuery] = useState("")
  const [section, setSection] = useState<ChildSectionFilter>("all")

  const filteredChildren = useMemo(
    () => filterChildren(childRecords, query, section),
    [childRecords, query, section]
  )

  if (childRecords.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center">
        <UsersRound aria-hidden="true" className="size-10 text-muted-foreground" />
        <h2 className="font-semibold">Aucun enfant pour le moment</h2>
        <p className="text-sm text-muted-foreground">
          La liste des enfants apparaîtra ici dès qu’elle sera renseignée.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-sm">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un enfant"
            aria-label="Rechercher par prénom ou nom"
            className="h-10 pl-9"
          />
        </label>

        <div role="group" aria-label="Filtrer par section" className="flex flex-wrap gap-2">
          {sections.map((item) => (
            <Button
              key={item.value}
              type="button"
              size="sm"
              variant={section === item.value ? "default" : "outline"}
              aria-pressed={section === item.value}
              onClick={() => setSection(item.value)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {filteredChildren.length === 0 ? (
        <div className="rounded-xl border border-dashed px-6 py-12 text-center">
          <p className="font-medium">Aucun enfant ne correspond à cette recherche.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Modifiez le nom recherché ou choisissez une autre section.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredChildren.map((child) => (
            <li key={child.id}>
              <Link
                href={`/staff/children/${child.id}`}
                className="group flex h-full items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChildAvatar
                  id={child.id}
                  firstName={child.first_name}
                  lastName={child.last_name}
                  photoUrl={child.photo_url}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold group-hover:text-primary">
                    {child.first_name} {child.last_name}
                  </span>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${sectionBadgeColors[child.section]}`}
                  >
                    {sectionLabels[child.section]}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
