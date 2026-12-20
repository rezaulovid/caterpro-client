"use client"

import { ArrowDownRight, ArrowUpRight, Minus, Wallet } from "lucide-react"

import { formatChange, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { RevenueComparisonPoint } from "@/types/admin"

import { RevenueLineChart } from "../charts/RevenueLineChart"
import { SectionCard } from "../ui/SectionCard"

export interface RevenueComparisonPanelProps {
  comparison: readonly RevenueComparisonPoint[]
  currentTotal: number
  previousTotal: number
  title?: string
  description?: string
  chartHeight?: number
  className?: string
}

/**
 * Revenue panel shared by the Overview and Analytics pages: current-period
 * totals versus the preceding period, rendered as a responsive line chart.
 */
export function RevenueComparisonPanel({
  comparison,
  currentTotal,
  previousTotal,
  title = "Revenue overview",
  description = "Revenue received from paid transactions each month, compared with the previous period.",
  chartHeight = 280,
  className,
}: RevenueComparisonPanelProps) {
  const changePercent =
    previousTotal > 0 ? ((currentTotal - previousTotal) / previousTotal) * 100 : null
  const isUp = typeof changePercent === "number" && changePercent > 0
  const isDown = typeof changePercent === "number" && changePercent < 0

  return (
    <SectionCard
      title={title}
      description={description}
      icon={Wallet}
      className={className}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      <div className="mb-4 flex flex-wrap items-stretch gap-3">
        <div className="min-w-[150px] flex-1 rounded-xl border border-admin-line bg-admin-cream/45 px-4 py-3">
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Current period
          </p>
          <p className="mt-1 font-display text-xl leading-none font-bold text-admin-ink">
            {formatTaka(currentTotal)}
          </p>
        </div>
        <div className="min-w-[150px] flex-1 rounded-xl border border-admin-line bg-admin-cream/45 px-4 py-3">
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Previous period
          </p>
          <p className="mt-1 font-display text-xl leading-none font-bold text-admin-muted">
            {formatTaka(previousTotal)}
          </p>
        </div>
        <div className="flex min-w-[132px] flex-col justify-center rounded-xl border border-admin-line bg-admin-ivory px-4 py-3">
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Change
          </p>
          <p
            className={cn(
              "mt-1 inline-flex items-center gap-1 font-display text-xl leading-none font-bold",
              isUp
                ? "text-[#116b44]"
                : isDown
                  ? "text-[#b33838]"
                  : "text-admin-ink"
            )}
          >
            {isUp ? (
              <ArrowUpRight aria-hidden="true" className="size-4" />
            ) : isDown ? (
              <ArrowDownRight aria-hidden="true" className="size-4" />
            ) : (
              <Minus aria-hidden="true" className="size-4" />
            )}
            {formatChange(changePercent)}
          </p>
        </div>
      </div>

      <RevenueLineChart data={comparison} height={chartHeight} />
    </SectionCard>
  )
}
