import { cn } from "@/lib/utils"

export interface DetailGridProps {
  children: React.ReactNode
  className?: string
}

/** Key/value grid used inside admin detail dialogs. */
export function DetailGrid({ children, className }: DetailGridProps) {
  return (
    <dl
      className={cn(
        "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2",
        className
      )}
    >
      {children}
    </dl>
  )
}

export interface DetailItemProps {
  label: string
  children: React.ReactNode
  /** Span both columns on small-and-up screens. */
  full?: boolean
  className?: string
}

export function DetailItem({
  label,
  children,
  full = false,
  className,
}: DetailItemProps) {
  return (
    <div className={cn(full && "sm:col-span-2", className)}>
      <dt className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm leading-relaxed break-words text-admin-ink">
        {children}
      </dd>
    </div>
  )
}

/** Muted placeholder for empty values inside detail items. */
export function DetailEmpty() {
  return <span className="text-admin-muted">—</span>
}
