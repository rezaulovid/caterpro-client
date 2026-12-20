"use client"

import { Activity } from "lucide-react"

import { MonthlyTrendChart, type MonthlyTrendPoint } from "../charts/MonthlyTrendChart"
import { SectionCard } from "../ui/SectionCard"
import type { MonthlyCountPoint } from "@/types/admin"
import { cn } from "@/lib/utils"

export interface MonthlyActivityPanelProps {
  monthlyBookings: readonly MonthlyCountPoint[]
  monthlyCompletedEvents: readonly MonthlyCountPoint[]
  className?: string
}

/** Merges the two monthly series returned by the API into chart points. */
export function buildMonthlyTrendPoints(
  monthlyBookings: readonly MonthlyCountPoint[],
  monthlyCompletedEvents: readonly MonthlyCountPoint[]
): MonthlyTrendPoint[] {
  const bookingMap = new Map(monthlyBookings.map((point) => [point.month, point.count]))
  const completedMap = new Map(
    monthlyCompletedEvents.map((point) => [point.month, point.count])
  )
  const months = Array.from(
    new Set([...bookingMap.keys(), ...completedMap.keys()])
  ).sort()

  return months.map((month) => ({
    month,
    bookings: bookingMap.get(month) ?? 0,
    completed: completedMap.get(month) ?? 0,
  }))
}

/** Grouped bar chart comparing booking requests with completed events. */
export function MonthlyActivityPanel({
  monthlyBookings,
  monthlyCompletedEvents,
  className,
}: MonthlyActivityPanelProps) {
  const points = buildMonthlyTrendPoints(monthlyBookings, monthlyCompletedEvents)

  return (
    <SectionCard
      title="Booking activity"
      description="Booking requests compared with completed events for each month in the selected range."
      icon={Activity}
      className={cn(className)}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      <MonthlyTrendChart points={points} height={280} />
    </SectionCard>
  )
}
