"use client"

import Image from "next/image"
import { useState } from "react"

import { getInitials } from "@/lib/admin-format"
import { cn } from "@/lib/utils"

type AvatarSize = "sm" | "md" | "lg" | "xl"

const SIZE_STYLES: Record<AvatarSize, string> = {
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-12 text-sm",
  xl: "size-20 text-xl",
}

const SIZE_PX: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 80,
}

/**
 * Inline profile photos produced by the profile image picker. Restricted to
 * raster formats so a data URL can never carry markup or scripts.
 */
const INLINE_IMAGE_PATTERN =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i

export interface AvatarProps {
  name: string
  image?: string | null
  size?: AvatarSize
  className?: string
}

function isUsableImage(image: string | null | undefined): image is string {
  if (typeof image !== "string" || image.length === 0) return false
  return (
    image.startsWith("/") ||
    /^https?:\/\//i.test(image) ||
    INLINE_IMAGE_PATTERN.test(image)
  )
}

/** Circular avatar with a graceful initials fallback for missing/broken images. */
export function Avatar({ name, image, size = "md", className }: AvatarProps) {
  // Track which source failed so a new preview image is always tried afresh.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const src = isUsableImage(image) ? image : null
  const showImage = src !== null && failedSrc !== src

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-admin-forest-soft font-bold tracking-wide text-admin-forest ring-1 ring-admin-forest/10",
        SIZE_STYLES[size],
        className
      )}
      aria-hidden="true"
    >
      {showImage ? (
        <Image
          src={src}
          alt=""
          width={SIZE_PX[size]}
          height={SIZE_PX[size]}
          unoptimized
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  )
}
