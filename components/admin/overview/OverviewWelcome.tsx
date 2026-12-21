"use client"

import { CalendarRange, RefreshCw } from "lucide-react"

import { ADMIN_RANGE_OPTIONS } from "@/constants/admin"
import { useAdminUser } from "@/components/admin/ui/AdminUserContext"
import { cn } from "@/lib/utils"

import { AdminButton } from "../ui/Button"
import { Select } from "../ui/Field"

export interface OverviewWelcomeProps {
  months: number
  onMonthsChange: (months: number) => void
  onRefresh: () => void
  refreshing?: boolean
}

/** Greeting block for the admin overview with its date-range filter. */
export function OverviewWelcome({
  months,
  onMonthsChange,
  onRefresh,
  refreshing = false,
}: OverviewWelcomeProps) {
  const user = useAdminUser()

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-[0.18em] text-admin-orange uppercase">
          Admin Dashboard
        </p>
        <h1 className="mt-1 font-display text-[1.9rem] leading-tight font-semibold tracking-[-0.01em] text-admin-ink sm:text-[2.35rem]">
          Welcome back, {user.name}!
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-admin-muted">
          Here’s what’s happening across CaterPro — customers, catering
          managers, packages, bookings and revenue at a glance.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <CalendarRange
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-admin-muted"
          />
          <Select
            aria-label="Date range"
            value={months}
            onChange={(event) => onMonthsChange(Number(event.target.value))}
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
          aria-label="Refresh dashboard"
          title="Refresh dashboard"
          disabled={refreshing}
          onClick={onRefresh}
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-4", refreshing && "animate-spin")}
          />
        </AdminButton>
      </div>
    </div>
  )
}
