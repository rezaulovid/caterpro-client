"use client"

import Link from "next/link"
import { ArrowUpRight, Trophy } from "lucide-react"

import { adminRoutes } from "@/constants/admin"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { ManagerBookingsStat } from "@/types/admin"

import { SectionCard } from "../ui/SectionCard"
import { EmptyState } from "../ui/States"

export interface ManagerPerformancePanelProps {
  rows: readonly ManagerBookingsStat[]
  /** Maximum rows shown before deferring to the full managers page. */
  limit?: number
  className?: string
}

/** Ranks catering managers by booking volume with revenue and completion counts. */
export function ManagerPerformancePanel({
  rows,
  limit = 6,
  className,
}: ManagerPerformancePanelProps) {
  const visible = rows.slice(0, limit)
  const remaining = rows.length - visible.length
  const maxBookings = Math.max(...rows.map((row) => row.totalBookings), 1)

  return (
    <SectionCard
      title="Manager performance"
      description="Booking volume and revenue by catering manager in the selected range."
      icon={Trophy}
      className={cn(className)}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
      action={
        <Link
          href={adminRoutes.managers}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          All managers
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      {visible.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title="No manager bookings yet"
          description="As soon as catering managers receive bookings, their performance will be ranked here."
          compact
        />
      ) : (
        <>
          <ol className="space-y-2.5">
            {visible.map((row, index) => {
              const share = row.totalBookings > 0 ? (row.totalBookings / maxBookings) * 100 : 0
              return (
                <li
                  key={row.managerId}
                  className="rounded-xl border border-admin-line/85 bg-admin-cream/25 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-[11px] font-bold text-admin-forest">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-admin-ink">
                          {row.managerName}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-admin-muted">
                          {formatNumber(row.totalBookings)}{" "}
                          {row.totalBookings === 1 ? "booking" : "bookings"} ·{" "}
                          {formatNumber(row.confirmedBookings)} confirmed ·{" "}
                          {formatNumber(row.completedEvents)} completed
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-[13px] font-semibold whitespace-nowrap tabular-nums text-admin-ink">
                      {formatTaka(row.revenue)}
                    </p>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-admin-cream">
                    <div
                      aria-hidden="true"
                      className="h-full rounded-full bg-admin-forest"
                      style={{ width: `${Math.max(share, row.totalBookings > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </li>
              )
            })}
          </ol>
          {remaining > 0 ? (
            <p className="mt-3 text-[11px] text-admin-muted">
              +{remaining} more {remaining === 1 ? "manager" : "managers"} not shown.{" "}
              <Link
                href={adminRoutes.managers}
                className="font-semibold text-admin-forest hover:underline"
              >
                Browse all managers
              </Link>
            </p>
          ) : null}
        </>
      )}
    </SectionCard>
  )
}
