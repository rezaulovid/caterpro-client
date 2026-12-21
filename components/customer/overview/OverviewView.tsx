"use client"

import { useMemo } from "react"

import {
  ErrorState,
  Skeleton,
  TableSkeleton,
} from "@/components/admin/ui/States"
import {
  CUSTOMER_INSIGHT_BOOKING_LIMIT,
  CUSTOMER_INSIGHT_MONTHS,
} from "@/constants/customer"
import { useCustomerQuery } from "@/hooks/use-customer-api"
import {
  buildCustomerMonthlyOverview,
} from "@/lib/customer-format"
import type {
  CustomerBooking,
  CustomerListEnvelope,
  CustomerOverview,
} from "@/types/customer"

import { useCustomerUser } from "../ui/CustomerUserContext"
import { BookingInsights } from "./BookingInsights"
import { OverviewStats, OverviewStatsSkeleton } from "./OverviewStats"
import { OverviewWelcome } from "./OverviewWelcome"
import { RecentBookingsPanel } from "./RecentBookingsPanel"

const OVERVIEW_PATH = "/analytics/customer/overview"
const INSIGHT_BOOKINGS_PATH = `/bookings?limit=${CUSTOMER_INSIGHT_BOOKING_LIMIT}&sort=newest`

function OverviewPanelsSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading overview panels">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6 xl:col-span-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-3 w-72 max-w-full" />
          <Skeleton className="mt-5 h-[264px] w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-2 h-3 w-56 max-w-full" />
          <Skeleton className="mx-auto mt-6 size-[188px] rounded-full" />
          <Skeleton className="mt-5 h-3 w-full" />
        </div>
      </div>
      <TableSkeleton rows={5} columns={6} />
    </div>
  )
}

/**
 * Customer overview: five real KPI cards, real booking insights derived from
 * the customer's own bookings, and a recent-bookings table with a link to the
 * full bookings page.
 *
 * `GET /api/analytics/customer/overview` is the source of the KPI cards and
 * the five recent bookings. The insight panels aggregate up to the latest 100
 * of the customer's own bookings through the same role-guarded API.
 */
export function OverviewView() {
  const user = useCustomerUser()
  const overviewQuery = useCustomerQuery<CustomerOverview>(OVERVIEW_PATH)
  const bookingsQuery = useCustomerQuery<CustomerListEnvelope<CustomerBooking>>(
    INSIGHT_BOOKINGS_PATH,
    { raw: true }
  )

  const bookings = useMemo(
    () => bookingsQuery.data?.data ?? [],
    [bookingsQuery.data]
  )
  const completedSparkline = useMemo(
    () =>
      buildCustomerMonthlyOverview(bookings, CUSTOMER_INSIGHT_MONTHS).points.map(
        (point) => point.completed
      ),
    [bookings]
  )

  const handleRefresh = () => {
    overviewQuery.refresh()
    bookingsQuery.refresh()
  }

  const isRefreshing = overviewQuery.isLoading && overviewQuery.data !== null
  const showInitialSkeleton =
    overviewQuery.isLoading && overviewQuery.data === null

  return (
    <div className="space-y-6">
      <OverviewWelcome
        name={user.name}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
      />

      {overviewQuery.error && !overviewQuery.data ? (
        <ErrorState
          title="We couldn’t load your dashboard"
          message={overviewQuery.error}
          onRetry={overviewQuery.refresh}
        />
      ) : showInitialSkeleton ? (
        <>
          <OverviewStatsSkeleton />
          <OverviewPanelsSkeleton />
        </>
      ) : overviewQuery.data ? (
        <>
          <OverviewStats
            overview={overviewQuery.data}
            completedSparkline={completedSparkline}
          />

          <BookingInsights
            bookings={bookings}
            isLoading={bookingsQuery.isLoading && !bookingsQuery.data}
            error={bookingsQuery.error}
            onRetry={bookingsQuery.refresh}
          />

          <RecentBookingsPanel bookings={overviewQuery.data.recentBookings} />
        </>
      ) : null}
    </div>
  )
}
