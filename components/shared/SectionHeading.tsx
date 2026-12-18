import { cn } from "@/lib/utils"

export interface SectionHeadingProps {
  title: string
  description?: string
  /** `center` adds the flanking terracotta rules seen in the editorial layout. */
  align?: "center" | "left"
  /** id applied to the `<h2>` so sections can reference it with `aria-labelledby`. */
  id?: string
  className?: string
  titleClassName?: string
  descriptionClassName?: string
}

/**
 * Reusable editorial section heading: Playfair Display title with optional
 * flanking rules (centred) or left-aligned introduction, plus a muted
 * description line.
 */
export function SectionHeading({
  title,
  description,
  align = "center",
  id,
  className,
  titleClassName,
  descriptionClassName,
}: SectionHeadingProps) {
  const centered = align === "center"

  return (
    <div
      className={cn(
        centered ? "mx-auto max-w-2xl text-center" : "max-w-xl text-left",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4",
          centered && "justify-center"
        )}
      >
        {centered && (
          <span
            aria-hidden="true"
            className="hidden h-px w-10 shrink-0 bg-brand-terracotta/75 sm:block"
          />
        )}
        <h2
          id={id}
          className={cn(
            "font-display text-[1.7rem] leading-[1.15] font-bold tracking-[-0.01em] text-brand-green text-balance sm:text-[2.1rem]",
            titleClassName
          )}
        >
          {title}
        </h2>
        {centered && (
          <span
            aria-hidden="true"
            className="hidden h-px w-10 shrink-0 bg-brand-terracotta/75 sm:block"
          />
        )}
      </div>

      {description && (
        <p
          className={cn(
            "mt-3 text-[15px] leading-relaxed text-brand-muted",
            centered && "mx-auto max-w-xl",
            descriptionClassName
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
