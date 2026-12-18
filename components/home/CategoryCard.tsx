import Link from "next/link"
import {
  ArrowRight,
  Briefcase,
  Cake,
  Gem,
  Trees,
  UsersRound,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

import { getPackagesHref } from "@/constants/navigation"
import { cn } from "@/lib/utils"
import type { CategoryIconName, CateringCategory } from "@/types/home"

const categoryIcons: Record<CategoryIconName, LucideIcon> = {
  wedding: Gem,
  corporate: Briefcase,
  birthday: Cake,
  outdoor: Trees,
  family: UsersRound,
}

export interface CategoryCardProps {
  category: CateringCategory
  exploreLabel?: string
  className?: string
}

/**
 * Occasion card used in "Explore Catering by Occasion". The whole card is a
 * single link to `/packages?category=<slug>`, using the same slug filter as the
 * navbar's Catering Services menu.
 */
export function CategoryCard({
  category,
  exploreLabel = "Explore",
  className,
}: CategoryCardProps) {
  const Icon = categoryIcons[category.icon] ?? UtensilsCrossed

  return (
    <Link
      href={getPackagesHref(category.slug)}
      className={cn(
        "group flex h-full flex-col items-center rounded-2xl border border-brand-border bg-[#FBF6EC] px-5 pt-7 pb-6 text-center shadow-[0_10px_26px_-20px_rgba(23,63,53,0.4)] outline-none transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out hover:-translate-y-1 hover:border-brand-terracotta/45 hover:bg-white hover:shadow-[0_22px_40px_-24px_rgba(23,63,53,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-white text-brand-terracotta ring-1 ring-brand-terracotta/15 shadow-[0_8px_18px_-12px_rgba(23,63,53,0.45)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0">
        <Icon aria-hidden="true" strokeWidth={1.6} className="size-7" />
      </span>

      <h3 className="mt-4 font-display text-[1.2rem] leading-snug font-semibold text-brand-ink">
        {category.name}
      </h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-brand-muted">
        {category.description}
      </p>

      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[11px] font-bold tracking-[0.16em] text-brand-green uppercase transition-colors duration-200 group-hover:text-brand-terracotta-dark">
        {exploreLabel}
        <ArrowRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        />
      </span>
    </Link>
  )
}
