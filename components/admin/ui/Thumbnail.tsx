"use client"

import Image from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"

import { cn } from "@/lib/utils"

function isUsableImage(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  )
}

export interface ThumbnailProps {
  src: string | null | undefined
  alt: string
  /** Size + radius classes; defaults are suited to table rows. */
  className?: string
  iconClassName?: string
}

/**
 * Square/rounded image thumbnail with a graceful placeholder when the URL is
 * missing, invalid or fails to load. Remote images load unoptimized because
 * package/category photos are arbitrary host URLs that cannot be enumerated in
 * `next.config.ts`.
 */
export function Thumbnail({
  src,
  alt,
  className,
  iconClassName,
}: ThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = isUsableImage(src) && failedSrc !== src

  return (
    <span
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-admin-cream text-admin-muted ring-1 ring-admin-line",
        className
      )}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="200px"
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      ) : (
        <ImageOff
          aria-hidden="true"
          className={cn("size-4", iconClassName)}
        />
      )}
    </span>
  )
}
