"use client"

import { ArrowRight, Star, Tag, UsersRound } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import type { CustomerPackage } from "@/types/customer"

import { PackageImage } from "./PackageImage"

/** Shortens long package copy for the card while keeping whole words. */
function toShortDescription(description: string, maxLength = 132): string {
  const normalized = description.replace(/\s+/g, " ").trim()
  if (normalized.length <= maxLength) return normalized
  const cut = normalized.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(" ")
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : maxLength).trimEnd()}…`
}

export interface PackageCardProps {
  pkg: CustomerPackage
  onViewDetails: (pkg: CustomerPackage) => void
}

/**
 * A published Catering package card: real photo, name, short description,
 * category, price per person, minimum guests and a View Details action.
 */
export function PackageCard({ pkg, onViewDetails }: PackageCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-admin-forest/20 hover:shadow-admin-pop">
      <div className="relative">
        <PackageImage
          src={pkg.image}
          alt={pkg.imageAlt || `${pkg.name} catering package`}
          className="h-48 w-full"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-admin-ivory/95 px-2.5 py-1 text-[11px] font-semibold text-admin-forest shadow-sm backdrop-blur">
          <Tag aria-hidden="true" className="size-3" />
          {pkg.category}
        </span>
        {pkg.featured ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-admin-orange px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            <Star aria-hidden="true" className="size-3 fill-current" />
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.15rem] leading-snug font-semibold text-admin-ink">
          {pkg.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-admin-muted">
          {toShortDescription(pkg.description)}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-admin-line/80 bg-admin-cream/40 p-3.5">
          <div className="min-w-0">
            <dt className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Price per person
            </dt>
            <dd className="mt-1 font-display text-lg leading-none font-bold text-admin-forest">
              {formatTaka(pkg.pricePerPerson)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Minimum guests
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-admin-ink">
              <UsersRound
                aria-hidden="true"
                className="size-3.5 text-admin-muted"
              />
              {formatNumber(pkg.minimumGuests)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <span className="text-[11px] text-admin-muted">
            {pkg.menuItems.length > 0
              ? `${formatNumber(pkg.menuItems.length)} menu item${pkg.menuItems.length === 1 ? "" : "s"}`
              : "Menu details inside"}
          </span>
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails(pkg)}
            aria-label={`View details for ${pkg.name}`}
            className="group/btn"
          >
            View Details
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover/btn:translate-x-0.5"
            />
          </AdminButton>
        </div>
      </div>
    </article>
  )
}
