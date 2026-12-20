import type { StatusTone } from "@/constants/admin"
import { cn } from "@/lib/utils"

const TONE_STYLES: Record<StatusTone, string> = {
  success: "bg-[#e6f4ec] text-[#116b44] ring-[#bfe3cf]",
  warning: "bg-[#fdf3e1] text-[#9a5f12] ring-[#f2d7a4]",
  danger: "bg-[#fdeceb] text-[#b33838] ring-[#f3c4c2]",
  info: "bg-[#e9f1f8] text-[#2d5f8a] ring-[#c5d9ea]",
  neutral: "bg-[#f1f0eb] text-[#5b6860] ring-[#e2dfd4]",
  orange: "bg-admin-orange-soft text-[#a9551c] ring-[#f1cdae]",
  violet: "bg-[#f0ecfa] text-[#5b45a3] ring-[#d8cff0]",
  forest: "bg-admin-forest text-admin-cream ring-admin-forest/30",
}

export interface StatusBadgeProps {
  tone?: StatusTone
  children: React.ReactNode
  dot?: boolean
  className?: string
}

/** Compact status pill used across tables, detail panels and chips. */
export function StatusBadge({
  tone = "neutral",
  children,
  dot = false,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] leading-none font-semibold tracking-wide whitespace-nowrap ring-1 ring-inset",
        TONE_STYLES[tone],
        className
      )}
    >
      {dot ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-current opacity-80" />
      ) : null}
      {children}
    </span>
  )
}
