"use client"

import Link from "next/link"
import { ArrowUpRight, Flame, Package } from "lucide-react"

import { adminRoutes } from "@/constants/admin"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { PopularPackage } from "@/types/admin"

import { SectionCard } from "../ui/SectionCard"
import { EmptyState } from "../ui/States"
import { Thumbnail } from "../ui/Thumbnail"

export interface PopularPackagesPanelProps {
  packages: readonly PopularPackage[]
  title?: string
  description?: string
  className?: string
  /** Defaults to the admin catalogue; manager views pass their own route. */
  href?: string
  actionLabel?: string
}

const RANK_STYLES = [
  "bg-admin-orange-soft text-[#a9551c]",
  "bg-admin-forest-soft text-admin-forest",
  "bg-[#fbf1dc] text-[#8a6116]",
]

/** Ranked list of the most-booked catering packages. */
export function PopularPackagesPanel({
  packages,
  title = "Popular packages",
  description = "The catering packages customers book the most.",
  className,
  href = adminRoutes.packages,
  actionLabel = "All packages",
}: PopularPackagesPanelProps) {
  return (
    <SectionCard
      title={title}
      description={description}
      icon={Flame}
      className={className}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
      action={
        <Link
          href={href}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          {actionLabel}
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      {packages.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No package bookings yet"
          description="Once customers book catering packages, the most popular ones will be ranked here."
          compact
        />
      ) : (
        <ol className="space-y-1">
          {packages.map((item, index) => (
            <li
              key={item.packageId}
              className="flex items-center gap-3 rounded-xl px-1.5 py-2 transition-colors hover:bg-admin-cream/50"
            >
              <span
                className={cn(
                  "inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  RANK_STYLES[index] ?? "bg-admin-cream text-admin-muted"
                )}
                aria-label={`Rank ${index + 1}`}
              >
                {index + 1}
              </span>
              <Thumbnail
                src={item.image}
                alt={item.name}
                className="size-11 rounded-xl"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-admin-ink">
                  {item.name}
                </p>
                <p className="truncate text-[11px] text-admin-muted">
                  {item.category}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[13px] font-semibold tabular-nums text-admin-ink">
                  {formatNumber(item.bookings)}{" "}
                  <span className="text-[11px] font-medium text-admin-muted">
                    {item.bookings === 1 ? "booking" : "bookings"}
                  </span>
                </p>
                <p className="text-[11px] tabular-nums text-admin-muted">
                  {formatTaka(item.revenue)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </SectionCard>
  )
}
