import { cn } from "@/lib/utils"

export interface SectionCardProps {
  title?: string
  description?: string
  action?: React.ReactNode
  /** Icon displayed in a tinted circle beside the title. */
  icon?: React.ElementType
  children: React.ReactNode
  className?: string
  bodyClassName?: string
  headerClassName?: string
}

/** White rounded panel used for dashboard widgets and detail sections. */
export function SectionCard({
  title,
  description,
  action,
  icon: Icon,
  children,
  className,
  bodyClassName,
  headerClassName,
}: SectionCardProps) {
  const hasHeader = Boolean(title || action)

  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card",
        className
      )}
    >
      {hasHeader ? (
        <header
          className={cn(
            "flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6",
            headerClassName
          )}
        >
          <div className="flex min-w-0 items-start gap-3">
            {Icon ? (
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                <Icon aria-hidden="true" className="size-[18px]" />
              </span>
            ) : null}
            <div className="min-w-0">
              {title ? (
                <h2 className="font-display text-[1.15rem] leading-snug font-semibold text-admin-ink">
                  {title}
                </h2>
              ) : null}
              {description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-admin-muted sm:text-[13px]">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
          {action ? (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {action}
            </div>
          ) : null}
        </header>
      ) : null}
      <div
        className={cn(
          hasHeader ? "px-5 pt-4 pb-5 sm:px-6" : "p-5 sm:p-6",
          "flex-1",
          bodyClassName
        )}
      >
        {children}
      </div>
    </section>
  )
}
