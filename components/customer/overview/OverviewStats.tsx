"use client"

import {
  BadgeCheck,
  CalendarCheck,
  Clock3,
  PartyPopper,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { Skeleton } from "@/components/admin/ui/States"
import { StatCard } from "@/components/admin/ui/StatCard"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import type { CustomerOverview } from "@/types/customer"

interface StatDefinition {
  id: string
  label: string
  value: string
  helper: string
  icon: LucideIcon
  tone: "forest" | "orange" | "gold" | "blue" | "plum" | "sage"
  sparkline?: readonly number[]
}

export interface OverviewStatsProps {
  overview: CustomerOverview
  /** Monthly completed-event counts for the optional sparkline. */
  completedSparkline?: readonly number[]
}

/**
 * The five required KPI cards for the customer overview. Every value comes
 * directly from `GET /api/analytics/customer/overview` for the signed-in
 * customer — nothing is estimated or mocked.
 */
export function OverviewStats({
  overview,
  completedSparkline,
}: OverviewStatsProps) {
  const cards: StatDefinition[] = [
    {
      id: "total-bookings",
      label: "Total Bookings",
      value: formatNumber(overview.totalBookings),
      helper: "Every catering request you’ve submitted",
      icon: CalendarCheck,
      tone: "forest",
    },
    {
      id: "pending-requests",
      label: "Pending Requests",
      value: formatNumber(overview.pendingRequests),
      helper: "Waiting for a catering manager’s review",
      icon: Clock3,
      tone: "orange",
    },
    {
      id: "confirmed-bookings",
      label: "Confirmed Bookings",
      value: formatNumber(overview.confirmedBookings),
      helper: "Confirmed, in preparation or underway",
      icon: BadgeCheck,
      tone: "blue",
    },
    {
      id: "completed-events",
      label: "Completed Events",
      value: formatNumber(overview.completedEvents),
      helper: "Events delivered by your catering team",
      icon: PartyPopper,
      tone: "sage",
      sparkline:
        completedSparkline && completedSparkline.length > 1
          ? completedSparkline
          : undefined,
    },
    {
      id: "total-paid",
      label: "Total Amount Paid",
      value: formatTaka(overview.totalAmountPaid),
      helper: "Sum of your verified completed payments",
      icon: Wallet,
      tone: "gold",
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <StatCard
          key={card.id}
          label={card.label}
          value={card.value}
          icon={card.icon}
          helper={card.helper}
          tone={card.tone}
          sparkline={card.sparkline}
        />
      ))}
    </div>
  )
}

/** Loading placeholder that mirrors the five-card overview grid. */
export function OverviewStatsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your booking summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card"
        >
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="size-11 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-28" />
          <Skeleton className="mt-3 h-3 w-full" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}
