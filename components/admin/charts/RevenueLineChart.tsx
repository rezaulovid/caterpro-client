"use client"

import { useState } from "react"

import { useElementWidth } from "@/hooks/use-admin-api"
import {
  formatMonth,
  formatMonthShort,
  formatTaka,
  formatTakaCompact,
} from "@/lib/admin-format"
import type { RevenueComparisonPoint } from "@/types/admin"
import { cn } from "@/lib/utils"

export interface RevenueLineChartProps {
  data: readonly RevenueComparisonPoint[]
  height?: number
  className?: string
  showLegend?: boolean
}

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1000
  const exponent = Math.floor(Math.log10(value))
  const fraction = value / 10 ** exponent
  const niceFraction =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10
  return niceFraction * 10 ** exponent
}

function buildPath(
  points: ReadonlyArray<{ x: number; y: number }>
): string {
  return points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`
    )
    .join(" ")
}

/**
 * Responsive two-series line chart: revenue in the current period versus the
 * preceding period, both in BDT. Pure SVG so no chart dependency is needed.
 */
export function RevenueLineChart({
  data,
  height = 280,
  className,
  showLegend = true,
}: RevenueLineChartProps) {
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
        No revenue recorded for this period yet.
      </div>
    )
  }

  const left = width > 0 && width < 420 ? 46 : 56
  const right = 14
  const top = 16
  const bottom = 30
  const safeWidth = Math.max(width, left + right + 10)
  const plotWidth = Math.max(safeWidth - left - right, 10)
  const plotHeight = Math.max(height - top - bottom, 10)

  const maxValue = niceMax(
    Math.max(...data.flatMap((point) => [point.current, point.previous]), 0)
  )
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ratio * maxValue)

  const xFor = (index: number) =>
    data.length <= 1
      ? left + plotWidth / 2
      : left + (index / (data.length - 1)) * plotWidth
  const yFor = (value: number) =>
    top + plotHeight - (Math.max(0, value) / maxValue) * plotHeight

  const currentPoints = data.map((point, index) => ({
    x: xFor(index),
    y: yFor(point.current),
  }))
  const previousPoints = data.map((point, index) => ({
    x: xFor(index),
    y: yFor(point.previous),
  }))

  const currentPath = buildPath(currentPoints)
  const previousPath = buildPath(previousPoints)

  const firstPoint = currentPoints[0]
  const lastPoint = currentPoints[currentPoints.length - 1]
  const areaPath =
    firstPoint && lastPoint
      ? `${currentPath} L${lastPoint.x.toFixed(2)},${(top + plotHeight).toFixed(2)} L${firstPoint.x.toFixed(2)},${(top + plotHeight).toFixed(2)} Z`
      : ""

  const labelStep = Math.max(
    1,
    Math.ceil(data.length / Math.max(2, Math.floor(plotWidth / 62)))
  )

  const activePoint = activeIndex !== null ? data[activeIndex] : undefined
  const activeX = activeIndex !== null ? xFor(activeIndex) : 0
  const activeY = activePoint ? yFor(activePoint.current) : 0
  const tooltipX = Math.min(Math.max(activeX, 84), Math.max(safeWidth - 84, 84))

  const summary = `Monthly revenue comparison. Current period total: ${formatTaka(
    data.reduce((sum, point) => sum + point.current, 0)
  )}.`

  return (
    <div className={className}>
      {showLegend ? (
        <div className="mb-2 flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-[11px] font-medium text-admin-muted">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-0.5 w-4 rounded-full bg-admin-forest" />
            Current period
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full border-t-2 border-dashed border-[#b9ae9c]"
            />
            Previous period
          </span>
        </div>
      ) : null}

      <div
        ref={containerRef}
        className="relative w-full touch-pan-y select-none"
        style={{ height }}
        onPointerMove={(event) => {
          if (data.length === 0) return
          const rect = event.currentTarget.getBoundingClientRect()
          const pointerX = event.clientX - rect.left
          const ratio = clamp((pointerX - left) / plotWidth, 0, 1)
          const index = Math.round(ratio * (data.length - 1))
          setActiveIndex(index)
        }}
        onPointerLeave={() => setActiveIndex(null)}
      >
        {width > 0 ? (
          <svg
            role="img"
            aria-label={summary}
            width={safeWidth}
            height={height}
            viewBox={`0 0 ${safeWidth} ${height}`}
            className="overflow-visible"
          >
            {/* Horizontal grid + Y axis labels */}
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

            {/* Previous period (dashed) */}
            <path
              d={previousPath}
              fill="none"
              stroke="#b9ae9c"
              strokeWidth={2}
              strokeDasharray="5 5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Current period area + line */}
            <path d={areaPath} fill="#193d32" fillOpacity={0.07} />
            <path
              d={currentPath}
              fill="none"
              stroke="#193d32"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* X axis labels */}
            {data.map((point, index) => {
              const isLast = index === data.length - 1
              if (index % labelStep !== 0 && !isLast) return null
              if (isLast && data.length > 1 && index % labelStep !== 0 && index - (Math.floor(index / labelStep) * labelStep) < Math.ceil(labelStep / 2)) {
                return null
              }
              return (
                <text
                  key={`${point.month}-${index}`}
                  x={xFor(index)}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize={10.5}
                  fill="#64746b"
                >
                  {formatMonthShort(point.month)}
                </text>
              )
            })}

            {/* Active guide */}
            {activePoint ? (
              <g pointerEvents="none">
                <line
                  x1={activeX}
                  x2={activeX}
                  y1={top}
                  y2={top + plotHeight}
                  stroke="#193d32"
                  strokeOpacity={0.25}
                  strokeDasharray="3 4"
                />
                <circle
                  cx={activeX}
                  cy={yFor(activePoint.previous)}
                  r={3}
                  fill="#b9ae9c"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                <circle
                  cx={activeX}
                  cy={activeY}
                  r={4.5}
                  fill="#193d32"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              </g>
            ) : data.length <= 12 && data.length > 1 ? (
              currentPoints.map((point, index) => (
                <circle
                  key={index}
                  cx={point.x}
                  cy={point.y}
                  r={2.6}
                  fill="#193d32"
                  stroke="#ffffff"
                  strokeWidth={1.4}
                />
              ))
            ) : null}
          </svg>
        ) : null}

        {activePoint ? (
          <div
            role="status"
            className="pointer-events-none absolute z-10 min-w-[148px] -translate-x-1/2 rounded-xl border border-admin-line bg-admin-ivory px-3 py-2.5 text-xs shadow-admin-pop"
            style={{
              left: tooltipX,
              top: Math.max(activeY - 12, 68),
              transform: "translate(-50%, -100%)",
            }}
          >
            <p className="font-semibold text-admin-ink">
              {formatMonth(activePoint.month)}
            </p>
            <p className="mt-1.5 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-admin-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-admin-forest" />
                Current
              </span>
              <span className="font-semibold text-admin-ink">
                {formatTaka(activePoint.current)}
              </span>
            </p>
            <p className="mt-0.5 flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-admin-muted">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#b9ae9c]" />
                Previous
              </span>
              <span className="font-medium text-admin-muted">
                {formatTaka(activePoint.previous)}
              </span>
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}
