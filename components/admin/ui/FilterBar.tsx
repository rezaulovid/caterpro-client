import { cn } from "@/lib/utils"

export const filterToolbarClasses =
  "rounded-2xl border border-admin-line bg-admin-ivory p-4 shadow-admin-card sm:p-5"

export interface FilterToolbarProps {
  children: React.ReactNode
  className?: string
}

/** Card wrapper for list filter controls. */
export function FilterToolbar({ children, className }: FilterToolbarProps) {
  return <div className={cn(filterToolbarClasses, className)}>{children}</div>
}

export interface FilterFieldProps {
  label: string
  children: React.ReactNode
  className?: string
}

/**
 * Visually labels a filter control. Controls themselves carry matching
 * `aria-label` attributes, so the caption is a plain span rather than a
 * second `<label>` around composite inputs such as the search box.
 */
export function FilterField({ label, children, className }: FilterFieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <span className="mb-1 block text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
        {label}
      </span>
      {children}
    </div>
  )
}

/** Slim inline notice used for read-only or informational banners. */
export function InfoNotice({
  children,
  tone = "info",
  className,
  icon,
}: {
  children: React.ReactNode
  tone?: "info" | "forest" | "warning"
  className?: string
  icon?: React.ReactNode
}) {
  const toneClasses =
    tone === "forest"
      ? "border-admin-forest/15 bg-admin-forest-soft text-admin-forest"
      : tone === "warning"
        ? "border-[#f2d7a4] bg-[#fdf7ea] text-[#8a5a14]"
        : "border-[#c5d9ea] bg-[#f4f9fd] text-[#2d5f8a]"

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-[13px] leading-relaxed",
        toneClasses,
        className
      )}
    >
      {icon ? <span className="mt-0.5 shrink-0">{icon}</span> : null}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
