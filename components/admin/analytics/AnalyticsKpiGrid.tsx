"use client"

import {
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Hourglass,
  Package,
  TrendingUp,
  UsersRound,
  Wallet,
} from "lucide-react"

import { formatNumber, formatTaka } from "@/lib/admin-format"
import type { AdminAnalytics } from "@/types/admin"

import { StatCard } from "../ui/StatCard"

export interface AnalyticsKpiGridProps {
  analytics: AdminAnalytics
}

/** Eight KPI cards summarising revenue, activity, accounts and payments. */
export function AnalyticsKpiGrid({ analytics }: AnalyticsKpiGridProps) {
  const periodChange =
    analytics.previousPeriodRevenue > 0
      ? ((analytics.currentPeriodRevenue - analytics.previousPeriodRevenue) /
          analytics.previousPeriodRevenue) *
        100
      : null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Revenue Received"
        value={formatTaka(analytics.totalRevenueReceived)}
        icon={Wallet}
        tone="forest"
        helper={`${formatNumber(analytics.successfulTransactions)} successful ${
          analytics.successfulTransactions === 1 ? "payment" : "payments"
        }`}
        changePercent={analytics.trends.revenue.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.revenue}
      />
      <StatCard
        label="Period Revenue"
        value={formatTaka(analytics.currentPeriodRevenue)}
        icon={TrendingUp}
        tone="orange"
        helper={`Previous period ${formatTaka(analytics.previousPeriodRevenue)}`}
        changePercent={periodChange}
        changeCaption="vs previous period"
      />
      <StatCard
        label="Total Bookings"
        value={formatNumber(analytics.totalBookings)}
        icon={CalendarCheck}
        tone="plum"
        changePercent={analytics.trends.bookings.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.bookings}
      />
      <StatCard
        label="Completed Events"
        value={formatNumber(analytics.completedEvents)}
        icon={CheckCircle2}
        tone="gold"
        changePercent={analytics.trends.completedEvents.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.completedEvents}
      />
      <StatCard
        label="Total Customers"
        value={formatNumber(analytics.totalCustomers)}
        icon={UsersRound}
        tone="blue"
        changePercent={analytics.trends.customers.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.customers}
      />
      <StatCard
        label="Catering Managers"
        value={formatNumber(analytics.totalManagers)}
        icon={ChefHat}
        tone="orange"
        changePercent={analytics.trends.managers.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.managers}
      />
      <StatCard
        label="Catering Packages"
        value={formatNumber(analytics.totalPackages)}
        icon={Package}
        tone="sage"
        changePercent={analytics.trends.packages.changePercent}
        changeCaption="vs last month"
        sparkline={analytics.sparklines.packages}
      />
      <StatCard
        label="Awaiting Payments"
        value={formatNumber(analytics.awaitingPayment.count)}
        icon={Hourglass}
        tone="forest"
        helper={`${formatTaka(
          analytics.awaitingPayment.amount
        )} from completed events not yet paid`}
      />
    </div>
  )
}
