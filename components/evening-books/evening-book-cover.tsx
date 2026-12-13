"use client"

import { useState } from "react"
import Image from "next/image"
import { BookOpen } from "lucide-react"

export function EveningBookCover({
  src,
  title,
}: {
  src: string | null
  title: string
}) {
  const [hasImageError, setHasImageError] = useState(false)

  return (
    <div className="flex aspect-[3/4] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent/40 sm:w-28">
      {src && !hasImageError ? (
        <Image
          src={src}
          alt={`Couverture de ${title}`}
          width={112}
          height={150}
          unoptimized
          onError={() => setHasImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-2 text-center text-muted-foreground">
          <BookOpen aria-hidden="true" className="size-8 text-primary" />
          <span className="text-xs">Couverture indisponible</span>
        </div>
      )}
    </div>
  )
}
