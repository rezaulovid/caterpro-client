import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"

import { formatChange } from "@/lib/admin-format"
import { cn } from "@/lib/utils"

import { Sparkline } from "../charts/Sparkline"

export interface StatCardProps {
  label: string
  value: string
  icon: React.ElementType
  /** Optional supporting line below the value. */
  helper?: string
  changePercent?: number | null
  changeCaption?: string
  sparkline?: readonly number[]
  /** Icon tint preset; maps to soft, premium accents. */
  tone?: "forest" | "orange" | "gold" | "blue" | "plum" | "sage" | "danger"
  className?: string
}

const TONE_STYLES = {
  forest: {
    icon: "bg-admin-forest-soft text-admin-forest",
    line: "#193d32",
  },
  orange: {
    icon: "bg-admin-orange-soft text-admin-orange",
    line: "#d58a58",
  },
  gold: {
    icon: "bg-[#fbf1dc] text-[#b07a1e]",
    line: "#c28a2c",
  },
  blue: {
    icon: "bg-[#e9f1f8] text-[#3c6f9c]",
    line: "#4a7fb5",
  },
  plum: {
    icon: "bg-[#efeaf9] text-[#6b55ad]",
    line: "#8b6fc7",
  },
  sage: {
    icon: "bg-[#e9f2ed] text-[#35735f]",
    line: "#35735f",
  },
  danger: {
    icon: "bg-[#fdeceb] text-[#b33838]",
    line: "#b33838",
  },
} as const

/**
 * KPI card from the overview reference: circular tinted icon, label, value,
 * month-over-month change chip and a compact sparkline footer.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  helper,
  changePercent,
  changeCaption = "vs last month",
  sparkline,
  tone = "forest",
  className,
}: StatCardProps) {
  const palette = TONE_STYLES[tone]
  const hasChange = changePercent !== undefined
  const isUp = typeof changePercent === "number" && changePercent > 0
  const isDown = typeof changePercent === "number" && changePercent < 0

  return (
    <article
      className={cn(
        "flex flex-col rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card transition-[box-shadow,border-color] duration-200 hover:border-admin-forest/20",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-full",
            palette.icon
          )}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {hasChange ? (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[11px] font-bold",
              isUp
                ? "bg-[#e6f4ec] text-[#116b44]"
                : isDown
                  ? "bg-[#fdeceb] text-[#b33838]"
                  : "bg-admin-cream text-admin-muted"
            )}
            title={`${formatChange(changePercent ?? null)} ${changeCaption}`}
          >
            {isUp ? (
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            ) : isDown ? (
              <ArrowDownRight aria-hidden="true" className="size-3.5" />
            ) : (
              <Minus aria-hidden="true" className="size-3.5" />
            )}
            {formatChange(changePercent ?? null)}
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-[13px] font-medium text-admin-muted">{label}</p>
      <p className="mt-1 font-display text-[1.65rem] leading-none font-bold tracking-[-0.01em] text-admin-ink">
        {value}
      </p>
      {helper ? (
        <p className="mt-1.5 text-xs leading-relaxed text-admin-muted">{helper}</p>
      ) : null}

      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-[11px] leading-snug text-admin-muted">
          {hasChange ? changeCaption : ""}
        </p>
        {sparkline && sparkline.length > 0 ? (
          <Sparkline values={sparkline} color={palette.line} className="h-8 w-24" />
        ) : null}
      </div>
    </article>
  )
}
