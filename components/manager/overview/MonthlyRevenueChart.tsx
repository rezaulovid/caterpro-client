"use client"

import { useState } from "react"

import { useElementWidth } from "@/hooks/use-admin-api"
import {
  formatMonth,
  formatMonthShort,
  formatNumber,
  formatTaka,
  formatTakaCompact,
} from "@/lib/admin-format"
import type { MonthlyRevenuePoint } from "@/types/admin"
import { cn } from "@/lib/utils"

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1000
  const exponent = Math.floor(Math.log10(value))
  const fraction = value / 10 ** exponent
  const niceFraction =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return niceFraction * 10 ** exponent
}

export interface MonthlyRevenueChartProps {
  data: readonly MonthlyRevenuePoint[]
  height?: number
  className?: string
}

/**
 * Monthly received revenue (verified Paid transactions only) as a responsive
 * SVG bar chart with hover/focus tooltips. Pure SVG — no chart dependency.
 */
export function MonthlyRevenueChart({
  data,
  height = 260,
  className,
}: MonthlyRevenueChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-dashed border-admin-line bg-admin-cream/40 text-sm text-admin-muted",
          className
        )}
        style={{ height }}
      >
        No revenue recorded yet.
      </div>
    )
  }

  const left = width > 0 && width < 420 ? 46 : 56
  const right = 12
  const top = 18
  const bottom = 30
  const safeWidth = Math.max(width, left + right + 10)
  const plotWidth = Math.max(safeWidth - left - right, 10)
  const plotHeight = Math.max(height - top - bottom, 10)

  const maxValue = niceMax(Math.max(...data.map((point) => point.revenue), 0))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * maxValue)
  const yFor = (value: number) =>
    top + plotHeight - (Math.max(0, value) / maxValue) * plotHeight
  const groupWidth = plotWidth / data.length
  const barWidth = Math.max(4, Math.min(20, groupWidth * 0.52))
  const labelStep = Math.max(
    1,
    Math.ceil(data.length / Math.max(2, Math.floor(plotWidth / 48)))
  )
  const activePoint = activeIndex !== null ? data[activeIndex] : undefined
  const activeCenterX =
    activeIndex !== null ? left + groupWidth * (activeIndex + 0.5) : 0
  const tooltipX = Math.min(
    Math.max(activeCenterX, 84),
    Math.max(safeWidth - 84, 84)
  )

  return (
    <div className={className}>
      <div
        ref={containerRef}
        className="relative w-full touch-pan-y select-none"
        style={{ height }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const pointerX = event.clientX - rect.left
          const index = Math.floor((pointerX - left) / groupWidth)
          setActiveIndex(index >= 0 && index < data.length ? index : null)
        }}
        onPointerLeave={() => setActiveIndex(null)}
      >
        {width > 0 ? (
          <svg
            role="img"
            aria-label="Monthly revenue received from verified paid transactions"
            width={safeWidth}
            height={height}
            viewBox={`0 0 ${safeWidth} ${height}`}
            className="overflow-visible"
          >
            {ticks.map((tick) => {
              const y = yFor(tick)
              return (
                <g key={tick}>
                  <line
                    x1={left}
                    x2={left + plotWidth}
                    y1={y}
                    y2={y}
                    stroke="#e9e5da"
                    strokeWidth={1}
                  />
                  <text
                    x={left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize={10.5}
                    fill="#64746b"
                  >
                    {formatTakaCompact(tick)}
                  </text>
                </g>
              )
            })}

            {data.map((point, index) => {
              const centerX = left + groupWidth * (index + 0.5)
              const barHeight = top + plotHeight - yFor(point.revenue)
              const isActive = activeIndex === index
              return (
                <g key={`${point.month}-${index}`}>
                  {isActive ? (
                    <rect
                      x={left + groupWidth * index + 1}
                      y={top}
                      width={Math.max(groupWidth - 2, 2)}
                      height={plotHeight}
                      rx={6}
                      fill="#193d32"
                      fillOpacity={0.045}
                    />
                  ) : null}
                  <rect
                    x={centerX - barWidth / 2}
                    y={yFor(point.revenue)}
                    width={barWidth}
                    height={Math.max(
                      barHeight,
                      point.revenue > 0 ? 2 : 0
                    )}
                    rx={4}
                    fill={isActive ? "#bd7444" : "#193d32"}
                    opacity={activeIndex === null || isActive ? 1 : 0.5}
                    className="transition-[fill,opacity] duration-150"
                  />
                  {index % labelStep === 0 || index === data.length - 1 ? (
                    <text
                      x={centerX}
                      y={height - 8}
                      textAnchor="middle"
                      fontSize={10.5}
                      fill="#64746b"
                    >
                      {formatMonthShort(point.month)}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </svg>
        ) : null}

        {activePoint ? (
          <div
            role="status"
            className="pointer-events-none absolute z-10 min-w-[160px] rounded-xl border border-admin-line bg-admin-ivory px-3 py-2.5 text-xs shadow-admin-pop"
            style={{ left: tooltipX, top: 4, transform: "translateX(-50%)" }}
          >
            <p className="font-semibold text-admin-ink">
              {formatMonth(activePoint.month)}
            </p>
            <p className="mt-1.5 flex items-center justify-between gap-4">
              <span className="text-admin-muted">Revenue</span>
              <span className="font-semibold text-admin-ink">
                {formatTaka(activePoint.revenue)}
              </span>
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-4">
              <span className="text-admin-muted">Paid transactions</span>
              <span className="font-semibold text-admin-ink">
                {formatNumber(activePoint.transactions)}
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
