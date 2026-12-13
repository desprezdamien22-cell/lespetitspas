"use client"

import Image from "next/image"
import { useState } from "react"
import { getChildAvatarColorIndex, getChildInitials } from "@/lib/child-avatar"

const avatarColors = [
  "bg-primary text-primary-foreground",
  "bg-secondary text-secondary-foreground",
  "bg-accent text-accent-foreground",
]

export function ChildAvatar({
  id,
  firstName,
  lastName,
  photoUrl,
  size = "md",
}: {
  id: string
  firstName: string
  lastName: string
  photoUrl: string | null
  size?: "md" | "lg"
}) {
  const [imageFailed, setImageFailed] = useState(false)
  const sizeClass = size === "lg" ? "size-24 text-2xl" : "size-14 text-base"

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${sizeClass} ${avatarColors[getChildAvatarColorIndex(id)]}`}
    >
      {photoUrl && !imageFailed ? (
        <Image
          src={photoUrl}
          alt={`${firstName} ${lastName}`}
          fill
          sizes={size === "lg" ? "96px" : "56px"}
          unoptimized
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{getChildInitials(firstName, lastName)}</span>
      )}
    </span>
  )
}
