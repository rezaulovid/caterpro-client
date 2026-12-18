import Link from "next/link"
import { ChefHat } from "lucide-react"

import { routes, siteConfig } from "@/constants/navigation"
import { cn } from "@/lib/utils"

export type LogoVariant = "default" | "light"

export interface LogoProps {
  /**
   * `default` renders the forest-green wordmark with a terracotta hat for light
   * surfaces. `light` renders a cream mark for dark surfaces like the footer.
   */
  variant?: LogoVariant
  className?: string
  /** Optional handler, e.g. to close a mobile menu once the logo is selected. */
  onClick?: () => void
}

/**
 * CaterPro brand mark: chef hat icon + Playfair Display wordmark. Always links
 * back to the home page.
 */
export function Logo({ variant = "default", className, onClick }: LogoProps) {
  const isLight = variant === "light"

  return (
    <Link
      href={routes.home}
      onClick={onClick}
      aria-label={`${siteConfig.name} — Home`}
      className={cn(
        "group inline-flex shrink-0 items-center gap-2.5 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4",
        isLight
          ? "focus-visible:outline-brand-cream"
          : "focus-visible:outline-brand-green",
        className
      )}
    >
      <ChefHat
        aria-hidden="true"
        strokeWidth={1.6}
        className={cn(
          "size-8 shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-6 sm:size-9",
          "motion-reduce:transition-none motion-reduce:group-hover:rotate-0",
          isLight ? "text-brand-cream" : "text-brand-terracotta"
        )}
      />
      <span
        className={cn(
          "font-display text-2xl leading-none font-bold tracking-[-0.015em] sm:text-[1.65rem]",
          isLight ? "text-brand-cream" : "text-brand-green"
        )}
      >
        {siteConfig.name}
      </span>
    </Link>
  )
}
