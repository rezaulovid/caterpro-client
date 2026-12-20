"use client"

import { useState } from "react"

import { useElementWidth } from "@/hooks/use-admin-api"
import {
  formatMonth,
  formatMonthShort,
  formatNumber,
} from "@/lib/admin-format"
import { cn } from "@/lib/utils"

export interface MonthlyTrendPoint {
  month: string
  bookings: number
  completed: number
}

export interface MonthlyTrendChartProps {
  points: readonly MonthlyTrendPoint[]
  height?: number
  className?: string
}

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 4
  const exponent = Math.floor(Math.log10(value))
  const fraction = value / 10 ** exponent
  const niceFraction =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return Math.max(4, Math.ceil((niceFraction * 10 ** exponent) / 4) * 4)
}

/**
 * Grouped bar chart comparing monthly booking requests with completed events.
 * Used on the Analytics page; responsive via ResizeObserver.
 */
export function MonthlyTrendChart({
  points,
  height = 260,
  className,
}: MonthlyTrendChartProps) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (points.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-dashed border-admin-line bg-admin-cream/40 text-sm text-admin-muted",
          className
        )}
        style={{ height }}
      >
        No booking activity recorded yet.
      </div>
    )
  }

  const left = 40
  const right = 12
  const top = 16
  const bottom = 30
  const safeWidth = Math.max(width, left + right + 10)
  const plotWidth = Math.max(safeWidth - left - right, 10)
  const plotHeight = Math.max(height - top - bottom, 10)

  const maxValue = niceMax(
    Math.max(...points.flatMap((point) => [point.bookings, point.completed]), 0)
  )
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * maxValue)
  const yFor = (value: number) =>
    top + plotHeight - (Math.max(0, value) / maxValue) * plotHeight

  const groupWidth = plotWidth / points.length
  const barWidth = Math.max(4, Math.min(13, groupWidth * 0.26))
  const gap = Math.max(2, Math.min(4, groupWidth * 0.08))
  const labelStep = Math.max(
    1,
    Math.ceil(points.length / Math.max(2, Math.floor(plotWidth / 46)))
  )

  const activePoint = activeIndex !== null ? points[activeIndex] : undefined
  const activeCenterX =
    activeIndex !== null ? left + groupWidth * (activeIndex + 0.5) : 0
  const tooltipX = Math.min(
    Math.max(activeCenterX, 78),
    Math.max(safeWidth - 78, 78)
  )

  return (
    <div className={className}>
      <div className="mb-2 flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-[11px] font-medium text-admin-muted">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-admin-forest" />
          Booking requests
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2.5 rounded-sm bg-admin-orange" />
          Completed events
        </span>
      </div>

      <div
        ref={containerRef}
        className="relative w-full touch-pan-y select-none"
        style={{ height }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect()
          const pointerX = event.clientX - rect.left
          const index = Math.floor((pointerX - left) / groupWidth)
          setActiveIndex(index >= 0 && index < points.length ? index : null)
        }}
        onPointerLeave={() => setActiveIndex(null)}
      >
        {width > 0 ? (
          <svg
            role="img"
            aria-label="Monthly booking requests compared with completed events"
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
                    fontSize={10}
                    fill="#64746b"
                  >
                    {Math.round(tick)}
                  </text>
                </g>
              )
            })}

            {activePoint && activeIndex !== null ? (
              <rect
                x={left + groupWidth * activeIndex + 1}
                y={top}
                width={Math.max(groupWidth - 2, 2)}
                height={plotHeight}
                fill="#064e3b"
                fillOpacity={0.045}
                rx={6}
              />
            ) : null}

            {points.map((point, index) => {
              const centerX = left + groupWidth * (index + 0.5)
              const bookingsHeight = top + plotHeight - yFor(point.bookings)
              const completedHeight = top + plotHeight - yFor(point.completed)
              return (
                <g key={`${point.month}-${index}`}>
                  <rect
                    x={centerX - barWidth - gap / 2}
                    y={yFor(point.bookings)}
                    width={barWidth}
                    height={Math.max(bookingsHeight, point.bookings > 0 ? 2 : 0)}
                    rx={3}
                    fill="#064e3b"
                    opacity={activeIndex === null || activeIndex === index ? 1 : 0.45}
                  />
                  <rect
                    x={centerX + gap / 2}
                    y={yFor(point.completed)}
                    width={barWidth}
                    height={Math.max(completedHeight, point.completed > 0 ? 2 : 0)}
                    rx={3}
                    fill="#d97736"
                    opacity={activeIndex === null || activeIndex === index ? 1 : 0.45}
                  />
                  {index % labelStep === 0 || index === points.length - 1 ? (
                    <text
                      x={centerX}
                      y={height - 8}
                      textAnchor="middle"
                      fontSize={10}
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
            className="pointer-events-none absolute z-10 min-w-[150px] rounded-xl border border-admin-line bg-admin-ivory px-3 py-2.5 text-xs shadow-admin-pop"
            style={{
              left: tooltipX,
              top: 4,
              transform: "translateX(-50%)",
            }}
          >
            <p className="font-semibold text-admin-ink">
              {formatMonth(activePoint.month)}
            </p>
            <p className="mt-1.5 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-admin-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-admin-forest" />
                Requests
              </span>
              <span className="font-semibold text-admin-ink">
                {formatNumber(activePoint.bookings)}
              </span>
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-admin-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-admin-orange" />
                Completed
              </span>
              <span className="font-semibold text-admin-ink">
                {formatNumber(activePoint.completed)}
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
