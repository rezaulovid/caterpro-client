"use client"

import { useState } from "react"

import {
  BOOKING_STATUS_COLORS,
  BOOKING_STATUS_ORDER,
} from "@/constants/admin"
import { formatNumber } from "@/lib/admin-format"
import type { StatusDistributionPoint } from "@/types/admin"
import { cn } from "@/lib/utils"

export interface BookingDonutChartProps {
  data: readonly StatusDistributionPoint[]
  className?: string
}

const SIZE = 188
const CENTER = SIZE / 2
const RADIUS = 64
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Donut chart of booking counts by status with an interactive legend. The
 * centre switches from the grand total to the hovered/focused status.
 */
export function BookingDonutChart({ data, className }: BookingDonutChartProps) {
  const [activeStatus, setActiveStatus] = useState<string | null>(null)

  const counts = new Map(data.map((point) => [point.status, point.count]))
  const total = data.reduce((sum, point) => sum + point.count, 0)

  const segments: Array<{
    status: string
    count: number
    color: string
    dash: number
    offset: number
  }> = []

  let accumulated = 0
  for (const status of BOOKING_STATUS_ORDER) {
    const count = counts.get(status) ?? 0
    if (count <= 0 || total <= 0) continue
    const dash = (count / total) * CIRCUMFERENCE
    segments.push({
      status,
      count,
      color: BOOKING_STATUS_COLORS[status] ?? "#9aa59f",
      dash,
      offset: accumulated,
    })
    accumulated += dash
  }

  const activeCount = activeStatus ? (counts.get(activeStatus) ?? 0) : null
  const activePercent =
    activeStatus && activeCount !== null && total > 0
      ? Math.round((activeCount / total) * 100)
      : null

  return (
    <div className={cn("flex flex-col items-center gap-5 sm:flex-row", className)}>
      <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
        <svg
          role="img"
          aria-label={`Bookings by status: ${formatNumber(total)} total`}
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="size-full"
        >
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="#efebe2"
            strokeWidth={20}
          />
          <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
            {segments.map((segment) => {
              const isActive = activeStatus === segment.status
              const isDimmed = activeStatus !== null && !isActive
              return (
                <circle
                  key={segment.status}
                  cx={CENTER}
                  cy={CENTER}
                  r={RADIUS}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={isActive ? 23 : 20}
                  strokeDasharray={`${Math.max(segment.dash - 2.5, 0.5)} ${CIRCUMFERENCE - Math.max(segment.dash - 2.5, 0.5)}`}
                  strokeDashoffset={-segment.offset}
                  strokeLinecap="butt"
                  opacity={isDimmed ? 0.35 : 1}
                  className="cursor-pointer transition-[opacity,stroke-width] duration-150"
                  onPointerEnter={() => setActiveStatus(segment.status)}
                  onPointerLeave={() => setActiveStatus(null)}
                />
              )
            })}
          </g>
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="font-display text-[1.75rem] leading-none font-bold text-admin-ink">
            {formatNumber(activeCount ?? total)}
          </span>
          <span className="mt-1 line-clamp-1 max-w-[104px] text-[10px] font-semibold tracking-[0.12em] text-admin-muted uppercase">
            {activeStatus ? `${activeStatus} · ${activePercent ?? 0}%` : "Total bookings"}
          </span>
        </div>
      </div>

      <ul className="grid w-full min-w-0 flex-1 grid-cols-1 gap-0.5 min-[420px]:grid-cols-2 lg:grid-cols-1">
        {BOOKING_STATUS_ORDER.map((status) => {
          const count = counts.get(status) ?? 0
          const percent = total > 0 ? Math.round((count / total) * 100) : 0
          const color = BOOKING_STATUS_COLORS[status] ?? "#9aa59f"
          const isActive = activeStatus === status
          return (
            <li key={status}>
              <button
                type="button"
                onPointerEnter={() => setActiveStatus(status)}
                onPointerLeave={() => setActiveStatus(null)}
                onFocus={() => setActiveStatus(status)}
                onBlur={() => setActiveStatus(null)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none",
                  isActive ? "bg-admin-cream" : "hover:bg-admin-cream/60"
                )}
              >
                <span className="flex min-w-0 items-center gap-2 text-admin-muted">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="truncate font-medium text-admin-ink">{status}</span>
                </span>
                <span className="shrink-0 tabular-nums text-admin-muted">
                  <span className="font-semibold text-admin-ink">{formatNumber(count)}</span>
                  <span className="ml-1.5 text-[10.5px]">{percent}%</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
