"use client"

import Image from "next/image"
import { useState } from "react"
import { ImageOff } from "lucide-react"

import { cn } from "@/lib/utils"

export interface ServiceImageProps {
  src: string
  alt: string
  className?: string
  imageClassName?: string
  sizes?: string
  priority?: boolean
}

export function ServiceImage({
  src,
  alt,
  className,
  imageClassName,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px",
  priority = false,
}: ServiceImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src

  return (
    <span
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-[linear-gradient(135deg,#e9f2ed_0%,#f7f3e9_55%,#f6e3d4_100%)] text-brand-green/60",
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
          priority={priority}
          onError={() => setFailedSrc(src)}
          className={cn("object-cover", imageClassName)}
        />
      ) : (
        <span className="flex flex-col items-center gap-2 px-4 text-center">
          <ImageOff aria-hidden="true" className="size-7" />
          <span className="text-xs font-medium">Image unavailable</span>
        </span>
      )}
    </span>
  )
}
