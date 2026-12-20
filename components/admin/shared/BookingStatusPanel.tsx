"use client"

import { ChartPie } from "lucide-react"

import { formatNumber } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { StatusDistributionPoint } from "@/types/admin"

import { BookingDonutChart } from "../charts/BookingDonutChart"
import { SectionCard } from "../ui/SectionCard"
import { EmptyState } from "../ui/States"

export interface BookingStatusPanelProps {
  distribution: readonly StatusDistributionPoint[]
  title?: string
  description?: string
  className?: string
}

/**
 * Booking-status doughnut shared by Overview and Analytics. Falls back to an
 * empty state when no booking has been recorded yet.
 */
export function BookingStatusPanel({
  distribution,
  title = "Booking status",
  description = "How bookings are distributed across the CaterPro workflow.",
  className,
}: BookingStatusPanelProps) {
  const total = distribution.reduce((sum, point) => sum + point.count, 0)

  return (
    <SectionCard
      title={title}
      description={description}
      icon={ChartPie}
      className={className}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      {total > 0 ? (
        <div className="space-y-3">
          <BookingDonutChart data={distribution} className="lg:flex-col lg:items-center" />
          <p className="border-t border-admin-line pt-3 text-xs leading-relaxed text-admin-muted">
            <span className="font-semibold text-admin-ink">
              {formatNumber(total)}
            </span>{" "}
            {total === 1 ? "booking" : "bookings"} across all statuses. Hover a
            segment or legend row for details.
          </p>
        </div>
      ) : (
        <EmptyState
          icon={ChartPie}
          title="No booking data yet"
          description="Status breakdowns will appear here as soon as customers start booking packages."
          compact
        />
      )}
    </SectionCard>
  )
}

/** Compact horizontal legend used when panels need a custom layout. */
export function BookingStatusLegend({
  distribution,
  className,
}: {
  distribution: readonly StatusDistributionPoint[]
  className?: string
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
      {distribution.map((point) => (
        <li
          key={point.status}
          className="flex items-center justify-between gap-2 rounded-lg bg-admin-cream/50 px-2.5 py-1.5 text-[11px]"
        >
          <span className="truncate font-medium text-admin-ink">{point.status}</span>
          <span className="font-semibold tabular-nums text-admin-muted">
            {formatNumber(point.count)}
          </span>
        </li>
      ))}
    </ul>
  )
}
