import { cn } from "@/lib/utils"

/**
 * Shared styling for Base UI Menu popups (Catering Services dropdown and the
 * signed-in account menu) so both menus stay visually consistent.
 */
export const menuPositionerClassName = "z-50 outline-none"

export const menuPopupClassName = cn(
  "origin-[var(--transform-origin)] rounded-2xl border border-brand-border bg-white p-1.5",
  "shadow-[0_24px_50px_-20px_rgba(23,63,53,0.35)]",
  "transition-[opacity,scale] duration-200 ease-out",
  "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
  "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
  "motion-reduce:transition-none"
)

export const menuItemClassName = cn(
  "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5",
  "text-sm font-medium text-brand-ink outline-none select-none",
  "transition-colors duration-150",
  "data-[highlighted]:bg-brand-cream data-[highlighted]:text-brand-green"
)
