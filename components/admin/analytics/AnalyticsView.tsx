"use client"

import { useState } from "react"
import { CalendarRange, RefreshCw } from "lucide-react"

import { ADMIN_RANGE_OPTIONS } from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import { buildQueryString } from "@/lib/admin-api"
import { cn } from "@/lib/utils"
import type { AdminAnalytics } from "@/types/admin"

import { BookingStatusPanel } from "../shared/BookingStatusPanel"
import { PopularPackagesPanel } from "../shared/PopularPackagesPanel"
import { RevenueComparisonPanel } from "../shared/RevenueComparisonPanel"
import { AdminButton } from "../ui/Button"
import { Select } from "../ui/Field"
import { PageHeader } from "../ui/PageHeader"
import { ErrorState, Skeleton } from "../ui/States"
import { AnalyticsKpiGrid } from "./AnalyticsKpiGrid"
import { AwaitingPaymentsPanel } from "./AwaitingPaymentsPanel"
import { GrowthPanel } from "./GrowthPanel"
import { ManagerPerformancePanel } from "./ManagerPerformancePanel"
import { MonthlyActivityPanel } from "./MonthlyActivityPanel"
import { TransactionHealthPanel } from "./TransactionHealthPanel"

function AnalyticsSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6" aria-busy="true">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card"
          >
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="size-11 rounded-full" />
              <Skeleton className="h-4 w-12" />
            </div>
            <Skeleton className="mt-4 h-3 w-24" />
            <Skeleton className="mt-3 h-7 w-28" />
            <Skeleton className="mt-4 h-8 w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-[360px] rounded-2xl xl:col-span-2" />
        <Skeleton className="h-[360px] rounded-2xl" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Skeleton className="h-[400px] rounded-2xl xl:col-span-2" />
        <Skeleton className="h-[400px] rounded-2xl" />
      </div>
      <span className="sr-only">Loading analytics…</span>
    </div>
  )
}

/** Admin analytics (`/dashboard/admin/analytics`): KPIs, trends and health. */
export function AnalyticsView() {
  const [months, setMonths] = useState(12)
  const path = `/analytics${buildQueryString({ months })}`
  const { data, error, isLoading, refresh } = useAdminQuery<AdminAnalytics>(path)

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Revenue, booking activity and manager performance. Headline totals cover all time; trends follow the selected range."
        actions={
          <>
            <div className="relative">
              <CalendarRange
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-admin-muted"
              />
              <Select
                aria-label="Date range"
                value={months}
                onChange={(event) => setMonths(Number(event.target.value))}
                className="min-w-[174px] pl-9"
              >
                {ADMIN_RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
            <AdminButton
              variant="secondary"
              size="icon"
              aria-label="Refresh analytics"
              title="Refresh analytics"
              disabled={isLoading}
              onClick={refresh}
            >
              <RefreshCw
                aria-hidden="true"
                className={cn("size-4", isLoading && "animate-spin")}
              />
            </AdminButton>
          </>
        }
      />

      {isLoading && !data ? (
        <AnalyticsSkeleton />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load analytics"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5 sm:space-y-6" aria-busy={isLoading}>
          <AnalyticsKpiGrid analytics={data} />

          <div className="grid gap-5 xl:grid-cols-3">
            <MonthlyActivityPanel
              monthlyBookings={data.monthlyBookings}
              monthlyCompletedEvents={data.monthlyCompletedEvents}
              className="xl:col-span-2"
            />
            <TransactionHealthPanel
              transactions={data.transactions}
              awaitingPayment={data.awaitingPayment}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-3">
            <RevenueComparisonPanel
              comparison={data.revenueComparison}
              currentTotal={data.currentPeriodRevenue}
              previousTotal={data.previousPeriodRevenue}
              title="Revenue comparison"
              className="xl:col-span-2"
            />
            <BookingStatusPanel distribution={data.statusDistribution} />
          </div>

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <ManagerPerformancePanel rows={data.bookingsPerManager} />
            <GrowthPanel
              monthlyNewCustomers={data.monthlyNewCustomers}
              monthlyNewManagers={data.monthlyNewManagers}
              monthlyNewPackages={data.monthlyNewPackages}
            />
            <PopularPackagesPanel packages={data.popularPackages} />
          </div>

          <AwaitingPaymentsPanel bookings={data.awaitingPaymentBookings} />
        </div>
      ) : null}
    </div>
  )
}
