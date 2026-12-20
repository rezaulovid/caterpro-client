import { CheckCircle2, Package, PowerOff, Tags } from "lucide-react"

import { formatNumber } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminCategory } from "@/types/admin"

export interface CategoriesSummaryProps {
  categories: readonly AdminCategory[]
}

const TILE_TONES = {
  forest: "bg-admin-forest-soft text-admin-forest",
  sage: "bg-[#e9f2ed] text-[#35735f]",
  orange: "bg-admin-orange-soft text-admin-orange",
  blue: "bg-[#e9f1f8] text-[#3c6f9c]",
} as const

/** Headline counts derived from the full category list (already fetched). */
export function CategoriesSummary({ categories }: CategoriesSummaryProps) {
  const active = categories.filter((category) => category.isActive).length
  const inactive = categories.length - active
  const totalPackages = categories.reduce(
    (sum, category) =>
      sum + (category.totalPackageCount ?? category.packageCount ?? 0),
    0
  )

  const tiles = [
    {
      label: "Total categories",
      value: formatNumber(categories.length),
      hint: "Every occasion category",
      icon: Tags,
      tone: "forest" as const,
    },
    {
      label: "Active",
      value: formatNumber(active),
      hint: "Shown to customers",
      icon: CheckCircle2,
      tone: "sage" as const,
    },
    {
      label: "Inactive",
      value: formatNumber(inactive),
      hint: "Hidden from public filters",
      icon: PowerOff,
      tone: "orange" as const,
    },
    {
      label: "Packages categorised",
      value: formatNumber(totalPackages),
      hint: "Including hidden and archived",
      icon: Package,
      tone: "blue" as const,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => {
        const Icon = tile.icon
        return (
          <article
            key={tile.label}
            className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-admin-muted">
                {tile.label}
              </p>
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                  TILE_TONES[tile.tone]
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl leading-none font-bold tracking-[-0.01em] text-admin-ink">
              {tile.value}
            </p>
            <p className="mt-2 text-[11px] leading-snug text-admin-muted">
              {tile.hint}
            </p>
          </article>
        )
      })}
    </div>
  )
}
