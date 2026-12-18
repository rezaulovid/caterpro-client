import Image from "next/image"
import { Quote, Star } from "lucide-react"

import { cn, isRemoteImage } from "@/lib/utils"
import type { Testimonial } from "@/types/home"

export interface TestimonialCardProps {
  testimonial: Testimonial
  className?: string
}

/** Initials fallback when a reviewer has no profile photo. */
function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")

  return initials || "CP"
}

/**
 * Customer review card: profile photo (or initials when none is provided),
 * name, event type, star rating and review text. Only approved reviews reach
 * this component — see `services/testimonial.service.ts`.
 */
export function TestimonialCard({
  testimonial,
  className,
}: TestimonialCardProps) {
  const { customerName, profileImage, eventType, rating, review } = testimonial
  const roundedRating = Math.min(5, Math.max(0, Math.round(rating)))

  return (
    <article
      className={cn(
        "group relative flex h-full w-full flex-col rounded-2xl border border-brand-border bg-white p-6 shadow-[0_14px_34px_-26px_rgba(23,63,53,0.45)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-brand-green/20 hover:shadow-[0_24px_44px_-28px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      <Quote
        aria-hidden="true"
        className="absolute top-5 right-5 size-8 text-brand-terracotta/20 transition-colors duration-300 group-hover:text-brand-terracotta/35"
      />

      <div className="flex items-center gap-3.5 pr-10">
        <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-cream font-display text-base font-bold text-brand-green ring-1 ring-brand-border">
          {profileImage ? (
            <Image
              src={profileImage}
              alt={`Portrait of ${customerName}`}
              fill
              unoptimized={isRemoteImage(profileImage)}
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <span aria-hidden="true">{getInitials(customerName)}</span>
          )}
        </span>

        <div className="min-w-0">
          <h3 className="truncate text-[15px] leading-snug font-semibold text-brand-ink">
            {customerName}
          </h3>
          <p className="mt-0.5 truncate text-xs font-medium tracking-wide text-brand-terracotta-dark">
            {eventType}
          </p>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Rated ${roundedRating} out of 5 stars`}
        className="mt-4 flex items-center gap-1"
      >
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            aria-hidden="true"
            strokeWidth={1.5}
            className={cn(
              "size-4",
              index < roundedRating
                ? "fill-brand-terracotta text-brand-terracotta"
                : "fill-brand-border/60 text-brand-border"
            )}
          />
        ))}
      </div>

      <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-brand-ink/85">
        <p>&ldquo;{review}&rdquo;</p>
      </blockquote>
    </article>
  )
}
