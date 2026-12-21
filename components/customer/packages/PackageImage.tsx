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

export interface PackageImageProps {
  src: string | null | undefined
  alt: string
  className?: string
  sizes?: string
}

/**
 * Catering package photo with a graceful branded fallback. Remote package
 * photos are loaded unoptimized because managers supply arbitrary host URLs.
 */
export function PackageImage({
  src,
  alt,
  className,
  sizes = "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 400px",
}: PackageImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = isUsableImage(src) && failedSrc !== src

  return (
    <span
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#e9f2ed_0%,#f7f3e9_55%,#f6e3d4_100%)] text-admin-forest/55",
        className
      )}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes={sizes}
          onError={() => setFailedSrc(src)}
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <span className="flex flex-col items-center gap-1.5 px-4 text-center">
          <ImageOff aria-hidden="true" className="size-6" />
          <span className="text-[11px] font-semibold tracking-wide text-admin-forest/70">
            Photo coming soon
          </span>
        </span>
      )}
    </span>
  )
}
