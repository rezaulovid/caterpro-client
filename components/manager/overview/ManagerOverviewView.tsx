"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CalendarRange,
  CircleDollarSign,
  Clock,
  Eye,
  PartyPopper,
  Package,
  Plus,
  ReceiptText,
  RefreshCw,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react"

import { BookingDonutChart } from "@/components/admin/charts/BookingDonutChart"
import { MonthlyTrendChart } from "@/components/admin/charts/MonthlyTrendChart"
import { PopularPackagesPanel } from "@/components/admin/shared/PopularPackagesPanel"
import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { StatCard } from "@/components/admin/ui/StatCard"
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  getBookingStatusTone,
  getTransactionStatusTone,
} from "@/constants/admin"
import { managerRoutes } from "@/constants/manager"
import { useManagerQuery } from "@/hooks/use-manager-api"
import {
  formatDate,
  formatDateTime,
  formatMonthShort,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import type {
  AdminBooking,
  AdminTransaction,
  Pagination,
} from "@/types/admin"
import type { ManagerOverview } from "@/types/manager"

import { BookingDetailDialog } from "../bookings/BookingDetailDialog"
import { MonthlyRevenueChart } from "./MonthlyRevenueChart"

interface BookingListEnvelope {
  data: AdminBooking[]
  pagination?: Pagination
}

interface PaymentListEnvelope {
  data: AdminTransaction[]
  pagination?: Pagination
}

function PanelLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
    >
      {children}
      <ArrowRight aria-hidden="true" className="size-3.5" />
    </Link>
  )
}

function PanelLoadingRows({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-2.5 w-3/5" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}

function PanelError({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-2 rounded-xl border border-[#f3c4c2] bg-[#fff8f7] px-4 py-6 text-center"
    >
      <p className="text-sm text-admin-muted">{message}</p>
      <AdminButton variant="secondary" size="sm" onClick={onRetry}>
        <RefreshCw aria-hidden="true" className="size-3.5" />
        Try again
      </AdminButton>
    </div>
  )
}

function BreakdownRow({
  label,
  count,
  amount,
  dotClass,
}: {
  label: string
  count: number
  amount?: number
  dotClass: string
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-admin-line/60 py-2.5 last:border-b-0 last:pb-0 first:pt-0">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={cn("size-2 shrink-0 rounded-full", dotClass)}
        />
        <span className="truncate text-[13px] font-medium text-admin-ink">
          {label}
        </span>
      </div>
      <div className="flex shrink-0 items-baseline gap-3 text-right">
        {amount !== undefined ? (
          <span className="text-[11.5px] tabular-nums text-admin-muted">
            {formatTaka(amount)}
          </span>
        ) : null}
        <span className="text-[13px] font-semibold tabular-nums text-admin-ink">
          {formatNumber(count)}
        </span>
      </div>
    </div>
  )
}

function EventDateBlock({ value }: { value: string }) {
  const date = new Date(value)
  const day = Number.isNaN(date.getTime()) ? "–" : String(date.getDate()).padStart(2, "0")
  const month = Number.isNaN(date.getTime()) ? "" : formatMonthShort(
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
  )
  return (
    <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border border-admin-line bg-admin-cream/50 leading-none">
      <span className="font-display text-base font-bold text-admin-forest">{day}</span>
      <span className="mt-0.5 text-[9.5px] font-bold tracking-[0.08em] text-admin-muted uppercase">
        {month}
      </span>
    </span>
  )
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6" aria-busy="true">
      <CardGridSkeleton cards={6} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card xl:col-span-7">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-2 h-3 w-64" />
          <Skeleton className="mt-5 h-[260px] w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card xl:col-span-5">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="mt-2 h-3 w-56" />
          <Skeleton className="mt-5 h-[220px] w-full rounded-xl" />
        </div>
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card xl:col-span-12">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-3 w-64" />
          <Skeleton className="mt-5 h-[260px] w-full rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card xl:col-span-7">
          <Skeleton className="h-5 w-44" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card xl:col-span-5">
          <Skeleton className="h-5 w-36" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * `/dashboard/manager` — Catering Manager overview. Every number and chart is
 * loaded from the authenticated manager's scoped API endpoints; no demo data.
 */
export function ManagerOverviewView() {
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)

  const overviewQuery = useManagerQuery<ManagerOverview>(
    "/analytics/manager/overview"
  )
  const paymentsQuery = useManagerQuery<PaymentListEnvelope>(
    "/payments?page=1&limit=5&sort=newest",
    { raw: true }
  )
  const eventsQuery = useManagerQuery<BookingListEnvelope>(
    "/bookings?stage=upcoming&page=1&limit=5&sort=event-date",
    { raw: true }
  )

  const overview = overviewQuery.data

  const activityPoints = overview
    ? overview.monthlyBookings.map((point) => ({
        month: point.month,
        bookings: point.count,
        completed:
          overview.monthlyCompletedEvents.find(
            (entry) => entry.month === point.month
          )?.count ?? 0,
      }))
    : []
  const hasActivity = activityPoints.some(
    (point) => point.bookings > 0 || point.completed > 0
  )
  const hasStatusData = (overview?.statusDistribution.length ?? 0) > 0
  const hasRevenue = (overview?.monthlyRevenue ?? []).some(
    (point) => point.revenue > 0
  )

  const recentBookings = overview?.recentBookings ?? []
  const upcomingEvents = eventsQuery.data?.data ?? []
  const recentPayments = paymentsQuery.data?.data ?? []

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Manager Dashboard"
        description="Track your catering packages, booking requests, confirmed events and received revenue — all scoped to your business."
        actions={
          <>
            <AdminButton
              variant="secondary"
              onClick={() => {
                overviewQuery.refresh()
                paymentsQuery.refresh()
                eventsQuery.refresh()
              }}
              loading={overviewQuery.isLoading && !!overview}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Refresh
            </AdminButton>
            <Link
              href={`${managerRoutes.packages}?new=1`}
              className={cn(adminButtonVariants({ variant: "orange", size: "md" }))}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add New Package
            </Link>
          </>
        }
      />

      {overviewQuery.isLoading && !overview ? (
        <OverviewSkeleton />
      ) : overviewQuery.error && !overview ? (
        <ErrorState
          title="We couldn’t load your dashboard"
          message={overviewQuery.error}
          onRetry={overviewQuery.refresh}
        />
      ) : overview ? (
        <>
          {/* Six KPI cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard
              label="Total Catering Packages"
              value={formatNumber(overview.totalPackages)}
              icon={Package}
              tone="forest"
              helper={`${formatNumber(overview.availablePackages)} available · ${formatNumber(overview.unavailablePackages)} unavailable`}
            />
            <StatCard
              label="Total Booking Requests"
              value={formatNumber(overview.totalBookingRequests)}
              icon={CalendarCheck}
              tone="orange"
              helper={`${formatNumber(overview.pendingRequests)} pending · ${formatNumber(overview.rejectedBookings)} rejected`}
            />
            <StatCard
              label="Confirmed Bookings"
              value={formatNumber(overview.confirmedBookings)}
              icon={CalendarRange}
              tone="blue"
              helper="Confirmed, preparing or in progress"
            />
            <StatCard
              label="Completed Events"
              value={formatNumber(overview.completedEvents)}
              icon={PartyPopper}
              tone="sage"
              helper="Events marked as completed"
            />
            <StatCard
              label="Total Revenue Received"
              value={formatTaka(overview.totalRevenueReceived)}
              icon={CircleDollarSign}
              tone="gold"
              helper={`${formatNumber(overview.successfulTransactions)} successful transaction${overview.successfulTransactions === 1 ? "" : "s"}`}
            />
            <StatCard
              label="Completed Events Awaiting Payment"
              value={formatNumber(overview.awaitingPayment.count)}
              icon={Clock}
              tone="plum"
              helper={`${formatTaka(overview.awaitingPayment.amount)} not yet received`}
            />
          </div>

          {/* Explicit status and payment breakdowns */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <SectionCard
              title="Packages & Bookings Breakdown"
              description="Availability of your packages and counts across every booking status."
              icon={BarChart3}
              className="xl:col-span-5"
              bodyClassName="px-5 pt-3 pb-5 sm:px-6"
            >
              <div className="divide-y divide-admin-line/70">
                <BreakdownRow
                  label="Available packages"
                  count={overview.availablePackages}
                  dotClass="bg-[#35735f]"
                />
                <BreakdownRow
                  label="Unavailable packages"
                  count={overview.unavailablePackages}
                  dotClass="bg-admin-muted"
                />
                <BreakdownRow
                  label="Pending requests"
                  count={overview.pendingRequests}
                  dotClass="bg-admin-orange"
                />
                <BreakdownRow
                  label="Confirmed bookings"
                  count={overview.confirmedBookings}
                  dotClass="bg-[#3c6f9c]"
                />
                <BreakdownRow
                  label="Rejected bookings"
                  count={overview.rejectedBookings}
                  dotClass="bg-[#b33838]"
                />
                <BreakdownRow
                  label="Completed events"
                  count={overview.completedEvents}
                  dotClass="bg-[#35735f]"
                />
              </div>
            </SectionCard>

            <SectionCard
              title="Payment & Revenue Breakdown"
              description="Gateway transaction outcomes across your bookings. Only verified Paid transactions count as received revenue."
              icon={Wallet}
              className="xl:col-span-7"
              bodyClassName="px-5 pt-3 pb-5 sm:px-6"
            >
              <div className="divide-y divide-admin-line/70">
                <BreakdownRow
                  label="Revenue received"
                  count={overview.transactions.successfulTransactions}
                  amount={overview.transactions.revenueReceived}
                  dotClass="bg-[#35735f]"
                />
                <BreakdownRow
                  label="Successful transactions"
                  count={overview.transactions.successful.count}
                  amount={overview.transactions.successful.amount}
                  dotClass="bg-[#116b44]"
                />
                <BreakdownRow
                  label="Pending transactions"
                  count={overview.transactions.pending.count}
                  amount={overview.transactions.pending.amount}
                  dotClass="bg-admin-orange"
                />
                <BreakdownRow
                  label="Failed transactions"
                  count={overview.transactions.failed.count}
                  amount={overview.transactions.failed.amount}
                  dotClass="bg-[#b33838]"
                />
                <BreakdownRow
                  label="Refunded transactions"
                  count={overview.transactions.refunded.count}
                  amount={overview.transactions.refunded.amount}
                  dotClass="bg-[#6b55ad]"
                />
                <BreakdownRow
                  label="Completed events awaiting payment"
                  count={overview.awaitingPayment.count}
                  amount={overview.awaitingPayment.amount}
                  dotClass="bg-[#b07a1e]"
                />
              </div>
            </SectionCard>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <SectionCard
              title="Booking Activity"
              description="Monthly booking requests received compared with completed events over the last 12 months."
              icon={Activity}
              className="xl:col-span-7"
            >
              {hasActivity ? (
                <MonthlyTrendChart points={activityPoints} height={260} />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="No booking activity yet"
                  description="New booking requests and completed events will be charted here as they happen."
                  compact
                />
              )}
            </SectionCard>

            <SectionCard
              title="Booking Status Distribution"
              description="Every booking request by its current workflow status."
              icon={BarChart3}
              className="xl:col-span-5"
            >
              {hasStatusData ? (
                <BookingDonutChart data={overview.statusDistribution} />
              ) : (
                <EmptyState
                  icon={BarChart3}
                  title="No booking requests yet"
                  description="Once customers request your packages, their status breakdown will appear here."
                  compact
                />
              )}
            </SectionCard>

            <SectionCard
              title="Monthly Revenue"
              description="Revenue received from verified Paid transactions only — unpaid bookings are never counted."
              icon={TrendingUp}
              className="xl:col-span-12"
            >
              {hasRevenue ? (
                <MonthlyRevenueChart
                  data={overview.monthlyRevenue}
                  height={250}
                />
              ) : (
                <EmptyState
                  icon={Wallet}
                  title="No payments received yet"
                  description="Verified payments from completed events will appear here by month."
                  compact
                />
              )}
            </SectionCard>
          </div>

          {/* Operational panels */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Recent booking requests */}
            <SectionCard
              title="Recent Booking Requests"
              description="The newest requests customers have sent to your business."
              icon={CalendarCheck}
              action={<PanelLink href={managerRoutes.bookings}>View all</PanelLink>}
              className="xl:col-span-7"
            >
              {recentBookings.length === 0 ? (
                <EmptyState
                  icon={CalendarCheck}
                  title="No booking requests yet"
                  description="When a customer requests one of your packages, it will show up here for review."
                  compact
                />
              ) : (
                <ul className="divide-y divide-admin-line/70">
                  {recentBookings.map((booking) => (
                    <li
                      key={booking.id}
                      className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <Avatar name={booking.customer.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-admin-ink">
                            {booking.customer.name}
                          </p>
                          <p
                            className="truncate text-[11.5px] text-admin-muted"
                            title={booking.package.name}
                          >
                            {booking.package.name} · {booking.eventType}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 pl-11 sm:justify-end sm:pl-0">
                        <div className="text-left sm:text-right">
                          <p className="text-[12.5px] font-semibold tabular-nums text-admin-ink">
                            {formatTaka(booking.totalAmount)}
                          </p>
                          <p className="text-[11px] whitespace-nowrap text-admin-muted">
                            {formatDate(booking.eventDate)} ·{" "}
                            {formatNumber(booking.guestCount)} guests
                          </p>
                        </div>
                        <StatusBadge tone={getBookingStatusTone(booking.status)} dot>
                          {booking.status}
                        </StatusBadge>
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          aria-label={`View booking ${booking.bookingNumber}`}
                          onClick={() => setSelectedBookingId(booking.id)}
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          View
                        </AdminButton>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>

            {/* Upcoming events */}
            <SectionCard
              title="Upcoming Events"
              description="Confirmed events moving through preparation."
              icon={CalendarRange}
              action={<PanelLink href={managerRoutes.events}>View events</PanelLink>}
              className="xl:col-span-5"
            >
              {eventsQuery.isLoading && !eventsQuery.data ? (
                <PanelLoadingRows rows={4} />
              ) : eventsQuery.error && !eventsQuery.data ? (
                <PanelError
                  message={eventsQuery.error}
                  onRetry={eventsQuery.refresh}
                />
              ) : upcomingEvents.length === 0 ? (
                <EmptyState
                  icon={CalendarRange}
                  title="No upcoming events"
                  description="Accept a pending booking request to add an event to your schedule."
                  compact
                />
              ) : (
                <ul className="divide-y divide-admin-line/70">
                  {upcomingEvents.map((event) => (
                    <li
                      key={event.id}
                      className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <EventDateBlock value={event.eventDate} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-admin-ink">
                          {event.eventType}
                        </p>
                        <p className="truncate text-[11.5px] text-admin-muted">
                          {event.customer.name} · {event.package.name}
                        </p>
                        <p className="truncate text-[11px] text-admin-muted">
                          {event.location}
                        </p>
                      </div>
                      <StatusBadge tone={getBookingStatusTone(event.status)} dot>
                        {event.status}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>

            {/* Recent payment activity */}
            <SectionCard
              title="Recent Payment Activity"
              description="Latest gateway transactions for your bookings."
              icon={ReceiptText}
              action={<PanelLink href={managerRoutes.payments}>View payments</PanelLink>}
              className="xl:col-span-7"
            >
              {paymentsQuery.isLoading && !paymentsQuery.data ? (
                <PanelLoadingRows rows={4} />
              ) : paymentsQuery.error && !paymentsQuery.data ? (
                <PanelError
                  message={paymentsQuery.error}
                  onRetry={paymentsQuery.refresh}
                />
              ) : recentPayments.length === 0 ? (
                <EmptyState
                  icon={ReceiptText}
                  title="No payment activity yet"
                  description="Once a customer pays a completed event through the gateway, the transaction appears here."
                  compact
                />
              ) : (
                <div className="admin-scroll -mx-1 overflow-x-auto px-1">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                        <th className="pb-2 font-bold">Customer</th>
                        <th className="pb-2 font-bold">Package / Booking</th>
                        <th className="pb-2 font-bold">Method</th>
                        <th className="pb-2 text-right font-bold">Amount</th>
                        <th className="pb-2 font-bold">Status</th>
                        <th className="pb-2 text-right font-bold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-admin-line/70">
                      {recentPayments.map((payment) => (
                        <tr key={payment.id}>
                          <td className="py-2.5 pr-3">
                            <p className="max-w-[140px] truncate text-[13px] font-medium text-admin-ink">
                              {payment.customer.name}
                            </p>
                          </td>
                          <td className="py-2.5 pr-3">
                            <p
                              className="max-w-[170px] truncate text-[12.5px] text-admin-ink"
                              title={payment.packageName ?? payment.bookingNumber}
                            >
                              {payment.packageName ?? "Package unavailable"}
                            </p>
                            <p className="text-[11px] text-admin-muted">
                              {payment.bookingNumber}
                            </p>
                          </td>
                          <td className="py-2.5 pr-3 text-[12px] text-admin-muted">
                            {payment.paymentMethod}
                          </td>
                          <td className="py-2.5 pr-3 text-right text-[13px] font-semibold whitespace-nowrap tabular-nums text-admin-ink">
                            {formatTaka(payment.amount)}
                          </td>
                          <td className="py-2.5 pr-3">
                            <StatusBadge
                              tone={getTransactionStatusTone(payment.status)}
                              dot
                            >
                              {getPaymentStatusLabel(payment.status)}
                            </StatusBadge>
                          </td>
                          <td className="py-2.5 text-right text-[11px] whitespace-nowrap text-admin-muted">
                            {payment.paidAt
                              ? formatDateTime(payment.paidAt)
                              : formatDateTime(payment.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            <PopularPackagesPanel
              packages={overview.popularPackages}
              title="Most Popular Packages"
              description="Your catering packages ranked by total bookings."
              href={managerRoutes.packages}
              actionLabel="All packages"
              className="xl:col-span-5"
            />

            {/* Quick actions */}
            <SectionCard
              title="Quick Actions"
              description="Shortcuts to the tasks you do most."
              icon={Zap}
              className="xl:col-span-12"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Link
                  href={`${managerRoutes.packages}?new=1`}
                  className="group flex items-start gap-3 rounded-2xl border border-admin-orange/30 bg-admin-orange-soft/45 p-4 transition-colors hover:border-admin-orange/60 hover:bg-admin-orange-soft/70 focus-visible:ring-2 focus-visible:ring-admin-orange/40 focus-visible:outline-none"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-admin-orange text-white shadow-[0_10px_22px_-14px_rgba(217,119,54,0.95)]">
                    <Plus aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-admin-ink">
                      Add New Package
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-admin-muted">
                      Create a catering package with pricing, minimum guests and
                      embedded menu items.
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-admin-orange transition-transform group-hover:translate-x-0.5"
                  />
                </Link>

                <Link
                  href={managerRoutes.bookings}
                  className="group flex items-center gap-3 rounded-2xl border border-admin-line bg-admin-cream/30 p-3.5 transition-colors hover:border-admin-forest/25 hover:bg-admin-cream/60 focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                    <CalendarCheck aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-admin-ink">
                      Review Booking Requests
                    </span>
                    <span className="block text-[11.5px] text-admin-muted">
                      {overview.pendingRequests > 0
                        ? `${formatNumber(overview.pendingRequests)} pending request${overview.pendingRequests === 1 ? "" : "s"}`
                        : "No pending requests right now"}
                    </span>
                  </span>
                  {overview.pendingRequests > 0 ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-admin-orange px-1.5 text-[10px] font-bold text-white">
                      {overview.pendingRequests > 99 ? "99+" : overview.pendingRequests}
                    </span>
                  ) : null}
                </Link>

                <Link
                  href={managerRoutes.events}
                  className="group flex items-center gap-3 rounded-2xl border border-admin-line bg-admin-cream/30 p-3.5 transition-colors hover:border-admin-forest/25 hover:bg-admin-cream/60 focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                    <CalendarRange aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-admin-ink">
                      Progress Events
                    </span>
                    <span className="block text-[11.5px] text-admin-muted">
                      {formatNumber(overview.confirmedBookings)} confirmed event
                      {overview.confirmedBookings === 1 ? "" : "s"} in your workflow
                    </span>
                  </span>
                </Link>

                <Link
                  href={managerRoutes.payments}
                  className="group flex items-center gap-3 rounded-2xl border border-admin-line bg-admin-cream/30 p-3.5 transition-colors hover:border-admin-forest/25 hover:bg-admin-cream/60 focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
                >
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                    <Wallet aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-admin-ink">
                      View Payments & Revenue
                    </span>
                    <span className="block text-[11.5px] text-admin-muted">
                      {formatNumber(overview.awaitingPayment.count)} completed
                      event{overview.awaitingPayment.count === 1 ? "" : "s"} awaiting payment
                    </span>
                  </span>
                </Link>
              </div>
            </SectionCard>
          </div>
        </>
      ) : null}

      <BookingDetailDialog
        bookingId={selectedBookingId}
        onOpenChange={(open) => {
          if (!open) setSelectedBookingId(null)
        }}
      />
    </div>
  )
}
