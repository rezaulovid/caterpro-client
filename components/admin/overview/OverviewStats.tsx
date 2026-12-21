import {
  CalendarCheck,
  CheckCircle2,
  ChefHat,
  Package,
  UsersRound,
  Wallet,
} from "lucide-react"

import { formatNumber, formatTaka } from "@/lib/admin-format"
import type { AdminOverview } from "@/types/admin"

import { StatCard } from "../ui/StatCard"

export interface OverviewStatsProps {
  overview: AdminOverview
}

/**
 * Six headline KPIs for the overview: customers, managers, packages,
 * bookings, completed events and revenue received.
 */
export function OverviewStats({ overview }: OverviewStatsProps) {
  const { trends, sparklines } = overview

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      <StatCard
        label="Total Registered Customers"
        value={formatNumber(overview.totalCustomers)}
        icon={UsersRound}
        tone="blue"
        changePercent={trends.customers.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.customers}
      />
      <StatCard
        label="Total Catering Managers"
        value={formatNumber(overview.totalManagers)}
        icon={ChefHat}
        tone="orange"
        helper={
          overview.pendingApprovals > 0
            ? `${formatNumber(overview.pendingApprovals)} awaiting approval`
            : "No approvals pending"
        }
        changePercent={trends.managers.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.managers}
      />
      <StatCard
        label="Total Catering Packages"
        value={formatNumber(overview.totalPackages)}
        icon={Package}
        tone="sage"
        changePercent={trends.packages.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.packages}
      />
      <StatCard
        label="Total Bookings"
        value={formatNumber(overview.totalBookings)}
        icon={CalendarCheck}
        tone="plum"
        changePercent={trends.bookings.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.bookings}
      />
      <StatCard
        label="Total Completed Events"
        value={formatNumber(overview.completedEvents)}
        icon={CheckCircle2}
        tone="gold"
        changePercent={trends.completedEvents.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.completedEvents}
      />
      <StatCard
        label="Total Revenue Received"
        value={formatTaka(overview.totalRevenueReceived)}
        icon={Wallet}
        tone="forest"
        helper={`${formatNumber(overview.successfulTransactions)} successful ${
          overview.successfulTransactions === 1 ? "payment" : "payments"
        }`}
        changePercent={trends.revenue.changePercent}
        changeCaption="vs last month"
        sparkline={sparklines.revenue}
      />
    </div>
  )
}
