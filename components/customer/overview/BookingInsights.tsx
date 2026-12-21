"use client"

import {
  Activity,
  BarChart3,
  CalendarRange,
  ChartPie,
  PieChart,
} from "lucide-react"

import { BookingDonutChart } from "@/components/admin/charts/BookingDonutChart"
import { MonthlyTrendChart } from "@/components/admin/charts/MonthlyTrendChart"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { EmptyState, ErrorState, Skeleton } from "@/components/admin/ui/States"
import {
  TableShell,
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "@/components/admin/ui/Table"
import { CUSTOMER_INSIGHT_MONTHS } from "@/constants/customer"
import { formatMonth, formatNumber, formatTaka } from "@/lib/admin-format"
import {
  buildCustomerMonthlyOverview,
  getBookingStatusDistribution,
} from "@/lib/customer-format"
import type { CustomerBooking } from "@/types/customer"
import { cn } from "@/lib/utils"

export interface BookingInsightsProps {
  bookings: readonly CustomerBooking[]
  isLoading: boolean
  error: string | null
  onRetry: () => void
}

/** Shared placeholder for the overview insight panels while bookings load. */
function InsightSkeleton({ height = 260 }: { height?: number }) {
  return (
    <div role="status" aria-label="Loading booking insights" className="space-y-3">
      <Skeleton className="h-3 w-40" />
      <div
        aria-hidden="true"
        className="w-full animate-pulse rounded-xl bg-admin-line/60"
        style={{ height }}
      />
      <span className="sr-only">Loading…</span>
    </div>
  )
}

/**
 * Real-data booking insight panels for the customer overview: a six-month
 * booking activity chart, the status distribution donut and a monthly booking
 * overview table aggregated from the customer's own bookings.
 */
export function BookingInsights({
  bookings,
  isLoading,
  error,
  onRetry,
}: BookingInsightsProps) {
  const { points, rows } = buildCustomerMonthlyOverview(
    bookings,
    CUSTOMER_INSIGHT_MONTHS
  )
  const distribution = getBookingStatusDistribution(bookings)
  const totalRequestsInWindow = points.reduce(
    (sum, point) => sum + point.bookings,
    0
  )
  const totalCompletedInWindow = points.reduce(
    (sum, point) => sum + point.completed,
    0
  )

  if (error) {
    return (
      <ErrorState
        title="We couldn’t load your booking insights"
        message={error}
        onRetry={onRetry}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <SectionCard
          title="Booking Activity"
          description="Requests you submitted compared with events completed over the last six months."
          icon={Activity}
          className="xl:col-span-2"
        >
          {isLoading ? (
            <InsightSkeleton />
          ) : totalRequestsInWindow === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No booking activity in the last six months"
              description="Once you request a package, your monthly booking activity will be charted here."
              compact
            />
          ) : (
            <>
              <MonthlyTrendChart points={points} height={264} />
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-admin-line/70 pt-4 sm:grid-cols-3">
                <div>
                  <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Requests
                  </dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-admin-ink">
                    {formatNumber(totalRequestsInWindow)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Completed
                  </dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-admin-ink">
                    {formatNumber(totalCompletedInWindow)}
                  </dd>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Busiest month
                  </dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-admin-ink">
                    {formatMonth(
                      points.reduce((best, point) =>
                        point.bookings > best.bookings ? point : best
                      ).month
                    )}
                  </dd>
                </div>
              </dl>
            </>
          )}
        </SectionCard>

        <SectionCard
          title="Booking Status Distribution"
          description="Where every one of your bookings currently stands."
          icon={ChartPie}
        >
          {isLoading ? (
            <InsightSkeleton height={200} />
          ) : distribution.length === 0 ? (
            <EmptyState
              icon={PieChart}
              title="No bookings to summarise yet"
              description="Your booking statuses will be broken down here as soon as you submit a request."
              compact
            />
          ) : (
            <BookingDonutChart data={distribution} />
          )}
        </SectionCard>
      </div>

      <SectionCard
        title="Monthly Booking Overview"
        description="A month-by-month summary of the requests you submitted, grouped by request date."
        icon={CalendarRange}
        bodyClassName="px-0 pt-4 pb-0"
      >
        {isLoading ? (
          <div className="px-5 pb-5 sm:px-6">
            <InsightSkeleton height={180} />
          </div>
        ) : totalRequestsInWindow === 0 && bookings.length === 0 ? (
          <div className="px-5 pb-5 sm:px-6">
            <EmptyState
              icon={CalendarRange}
              title="Nothing to summarise yet"
              description="Your monthly request totals, completed events and booking value will appear here."
              compact
            />
          </div>
        ) : (
          <TableShell className="rounded-none border-x-0 border-b-0 shadow-none">
            <table className={cn(tableClasses, "min-w-[680px]")}>
              <thead className={theadClasses}>
                <tr>
                  <th className={thClasses}>Month</th>
                  <th className={cn(thClasses, "text-right")}>Requests</th>
                  <th className={cn(thClasses, "text-right")}>Active</th>
                  <th className={cn(thClasses, "text-right")}>Completed</th>
                  <th className={cn(thClasses, "text-right")}>Cancelled / Rejected</th>
                  <th className={cn(thClasses, "text-right")}>Booking Value</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.month} className={trClasses}>
                    <td className={cn(tdClasses, "font-semibold whitespace-nowrap")}>
                      {formatMonth(row.month)}
                    </td>
                    <td className={cn(tdClasses, "text-right tabular-nums")}>
                      {formatNumber(row.requests)}
                    </td>
                    <td className={cn(tdClasses, "text-right tabular-nums")}>
                      {formatNumber(row.active)}
                    </td>
                    <td className={cn(tdClasses, "text-right tabular-nums")}>
                      {formatNumber(row.completed)}
                    </td>
                    <td className={cn(tdClasses, "text-right tabular-nums")}>
                      {formatNumber(row.closed)}
                    </td>
                    <td
                      className={cn(
                        tdClasses,
                        "text-right font-semibold whitespace-nowrap tabular-nums"
                      )}
                    >
                      {formatTaka(row.value)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableShell>
        )}
      </SectionCard>
    </div>
  )
}
