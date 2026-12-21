import Image from "next/image"
import { ArrowRight, UsersRound } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { getCateringServiceHref } from "@/constants/navigation"
import { cn, formatBDT, isRemoteImage } from "@/lib/utils"
import type { CateringPackage } from "@/types/home"

export interface PackageCardProps {
  cateringPackage: CateringPackage
  /** Label for the details action, supplied by the section for easy reuse. */
  viewDetailsLabel?: string
  className?: string
}

/**
 * Reusable catering package card: fixed 16:10 image, category label, name,
 * short description, BDT price per person, minimum guests and a View Details
 * action. Built as a flex column so every card in a row is equal height.
 */
export function PackageCard({
  cateringPackage,
  viewDetailsLabel = "View Details",
  className,
}: PackageCardProps) {
  const {
    id,
    name,
    description,
    category,
    image,
    imageAlt,
    pricePerPerson,
    minimumGuests,
  } = cateringPackage
  const hasPublicPackageId = /^[a-f0-9]{24}$/i.test(id)

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-[0_14px_34px_-24px_rgba(23,63,53,0.45)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-[0_26px_46px_-26px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-cream">
        <Image
          src={image}
          alt={imageAlt}
          fill
          unoptimized={isRemoteImage(image)}
          sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 300px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold tracking-[0.16em] text-brand-green uppercase shadow-[0_6px_16px_-10px_rgba(23,63,53,0.6)] backdrop-blur-sm">
          {category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.35rem] leading-snug font-semibold text-brand-ink">
          {name}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-brand-muted">
          {description}
        </p>

        <div className="mt-auto pt-4">
          <p className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-display text-[1.65rem] leading-none font-bold text-brand-green">
              {formatBDT(pricePerPerson)}
            </span>
            <span className="text-xs font-medium text-brand-muted">
              / per person
            </span>
          </p>

          {minimumGuests > 0 && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-brand-muted">
              <UsersRound
                aria-hidden="true"
                className="size-4 shrink-0 text-brand-terracotta"
              />
              Min. {minimumGuests} Guests
            </p>
          )}

          <ActionLink
            href={
              hasPublicPackageId
                ? `/packages/${encodeURIComponent(id)}`
                : getCateringServiceHref(cateringPackage.categorySlug)
            }
            size="sm"
            className="mt-5 h-10 w-full rounded-xl px-4"
          >
            {hasPublicPackageId ? viewDetailsLabel : "Explore Packages"}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
            />
            <span className="sr-only"> for {name}</span>
          </ActionLink>
        </div>
      </div>
    </article>
  )
}
