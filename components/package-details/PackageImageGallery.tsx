"use client"

import { useMemo, useState } from "react"

import { ServiceImage } from "@/components/catering-services/ServiceImage"
import { cn } from "@/lib/utils"

export interface PackageImageGalleryProps {
  name: string
  image: string
  imageAlt: string
  gallery: string[]
}

export function PackageImageGallery({
  name,
  image,
  imageAlt,
  gallery,
}: PackageImageGalleryProps) {
  const images = useMemo(
    () => Array.from(new Set([image, ...gallery].filter(Boolean))),
    [gallery, image]
  )
  const [selectedImage, setSelectedImage] = useState(image)

  return (
    <section aria-label={`${name} package photos`}>
      <ServiceImage
        key={selectedImage}
        src={selectedImage}
        alt={selectedImage === image ? imageAlt : `${name} catering package`}
        sizes="(max-width: 1023px) 100vw, 58vw"
        className="aspect-[16/10] w-full rounded-2xl border border-brand-border shadow-[0_18px_40px_-28px_rgba(23,63,53,0.55)]"
      />
      {images.length > 1 ? (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {images.map((src, index) => {
            const active = selectedImage === src
            return (
              <li key={`${src}-${index}`} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedImage(src)}
                  aria-label={`Show package photo ${index + 1}`}
                  aria-pressed={active}
                  className={cn(
                    "relative size-[4.5rem] overflow-hidden rounded-xl ring-2 transition-[opacity,ring-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green sm:size-20",
                    active
                      ? "ring-brand-terracotta"
                      : "opacity-75 ring-transparent hover:opacity-100"
                  )}
                >
                  <ServiceImage
                    src={src}
                    alt=""
                    sizes="80px"
                    className="size-full"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
