"use client"

import { useState } from "react"

import { buildQueryString, getErrorMessage } from "@/lib/admin-api"
import { useAdminQuery } from "@/hooks/use-admin-api"
import { setManagerApproval } from "@/services/admin/admin.service"
import type { AdminManager, AdminOverview } from "@/types/admin"

import { BookingStatusPanel } from "../shared/BookingStatusPanel"
import { PopularPackagesPanel } from "../shared/PopularPackagesPanel"
import { RevenueComparisonPanel } from "../shared/RevenueComparisonPanel"
import { useToast } from "../ui/Toast"
import { CardGridSkeleton, ErrorState, Skeleton } from "../ui/States"
import { ManagerOverviewPanel } from "./ManagerOverviewPanel"
import { OverviewStats } from "./OverviewStats"
import { OverviewWelcome } from "./OverviewWelcome"
import { QuickActionsPanel } from "./QuickActionsPanel"
import { RecentBookingsPanel } from "./RecentBookingsPanel"

/** Admin overview (`/dashboard/admin`): KPIs, charts, managers and bookings. */
export function OverviewView() {
  const { toast } = useToast()
  const [months, setMonths] = useState(12)
  const [approvingId, setApprovingId] = useState<string | null>(null)

  const path = `/overview${buildQueryString({ months })}`
  const { data, error, isLoading, refresh } = useAdminQuery<AdminOverview>(path)

  async function handleApprove(manager: AdminManager) {
    if (approvingId) return
    setApprovingId(manager.id)
    try {
      await setManagerApproval(manager.id, "approved")
      toast({
        title: "Manager approved",
        description: `${manager.name} is now an approved catering manager.`,
        variant: "success",
      })
      refresh()
    } catch (caught) {
      toast({
        title: "Couldn’t approve manager",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setApprovingId(null)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <OverviewWelcome
        months={months}
        onMonthsChange={setMonths}
        onRefresh={refresh}
        refreshing={isLoading}
      />

      {isLoading && !data ? (
        <div className="space-y-5" aria-busy="true">
          <CardGridSkeleton cards={6} />
          <div className="grid gap-5 xl:grid-cols-3">
            <Skeleton className="h-[400px] rounded-2xl xl:col-span-2" />
            <Skeleton className="h-[400px] rounded-2xl" />
          </div>
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <Skeleton className="h-[340px] rounded-2xl" />
            <Skeleton className="h-[340px] rounded-2xl" />
            <Skeleton className="h-[340px] rounded-2xl lg:col-span-2 xl:col-span-1" />
          </div>
          <Skeleton className="h-[320px] rounded-2xl" />
          <span className="sr-only">Loading dashboard…</span>
        </div>
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load the dashboard"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5 sm:space-y-6" aria-busy={isLoading}>
          <OverviewStats overview={data} />

          <div className="grid gap-5 xl:grid-cols-3">
            <RevenueComparisonPanel
              comparison={data.revenueComparison}
              currentTotal={data.currentPeriodRevenue}
              previousTotal={data.previousPeriodRevenue}
              className="xl:col-span-2"
            />
            <BookingStatusPanel distribution={data.statusDistribution} />
          </div>

          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <PopularPackagesPanel packages={data.popularPackages} />
            <ManagerOverviewPanel
              managers={data.recentManagers}
              onApprove={(manager) => void handleApprove(manager)}
              approvingId={approvingId}
            />
            <QuickActionsPanel />
          </div>

          <RecentBookingsPanel bookings={data.recentBookings} />
        </div>
      ) : null}
    </div>
  )
}
