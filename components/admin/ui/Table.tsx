import { cn } from "@/lib/utils"

/** Shared class names for admin data tables. */
export const tableClasses = "w-full min-w-[820px] border-collapse text-left text-sm"
export const theadClasses = "bg-admin-cream/55"
export const thClasses =
  "px-4 py-3 text-[10.5px] font-bold tracking-[0.12em] whitespace-nowrap text-admin-muted uppercase"
export const trClasses =
  "border-t border-admin-line/70 align-middle transition-colors hover:bg-admin-cream/30"
export const tdClasses = "px-4 py-3.5 align-middle text-[13px] text-admin-ink"

export interface TableShellProps {
  children: React.ReactNode
  footer?: React.ReactNode
  className?: string
}

/**
 * Card wrapper for admin tables: enables horizontal scrolling on small
 * screens without breaking the page layout and hosts an optional footer for
 * pagination.
 */
export function TableShell({ children, footer, className }: TableShellProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card",
        className
      )}
    >
      <div className="admin-scroll overflow-x-auto">{children}</div>
      {footer ? (
        <div className="border-t border-admin-line px-4 py-3.5 sm:px-5">
          {footer}
        </div>
      ) : null}
    </div>
  )
}

/** Compact sort/format for long text inside a table cell. */
export function truncateCell(value: string, max = 28): string {
  return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value
}
