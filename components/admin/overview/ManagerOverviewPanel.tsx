"use client"

import Link from "next/link"
import { ArrowUpRight, Check, ChefHat } from "lucide-react"

import { adminRoutes } from "@/constants/admin"
import { getApprovalLabel, formatNumber } from "@/lib/admin-format"
import { getApprovalTone } from "@/constants/admin"
import { buildQueryString } from "@/lib/admin-api"
import type { AdminManager } from "@/types/admin"
import { cn } from "@/lib/utils"

import { Avatar } from "../ui/Avatar"
import { AdminButton, adminButtonVariants } from "../ui/Button"
import { SectionCard } from "../ui/SectionCard"
import { EmptyState } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"

export interface ManagerOverviewPanelProps {
  managers: readonly AdminManager[]
  onApprove: (manager: AdminManager) => void
  approvingId?: string | null
}

/** Recent catering managers with approval status and quick moderation actions. */
export function ManagerOverviewPanel({
  managers,
  onApprove,
  approvingId = null,
}: ManagerOverviewPanelProps) {
  return (
    <SectionCard
      title="Manager overview"
      description="Recently joined catering managers and where they stand on approval."
      icon={ChefHat}
      action={
        <Link
          href={adminRoutes.managers}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          View all
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      {managers.length === 0 ? (
        <EmptyState
          icon={ChefHat}
          title="No catering managers yet"
          description="Managers appear here once customers are promoted to the catering manager role."
          compact
        />
      ) : (
        <ul className="space-y-2.5">
          {managers.map((manager) => {
            const busy = approvingId !== null
            const isApproving = approvingId === manager.id
            return (
              <li
                key={manager.id}
                className="rounded-xl border border-admin-line/85 bg-admin-cream/25 p-3"
              >
                <div className="flex items-start gap-3">
                  <Avatar name={manager.name} image={manager.image} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-admin-ink">
                      {manager.name}
                    </p>
                    <p className="truncate text-[11px] text-admin-muted">
                      {manager.email}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusBadge
                        tone={getApprovalTone(manager.approvalStatus)}
                        dot
                      >
                        {getApprovalLabel(manager.approvalStatus)}
                      </StatusBadge>
                      <StatusBadge tone={manager.isActive ? "success" : "neutral"}>
                        {manager.isActive ? "Active" : "Inactive"}
                      </StatusBadge>
                      <span className="text-[11px] text-admin-muted">
                        {formatNumber(manager.stats.totalBookings)}{" "}
                        {manager.stats.totalBookings === 1
                          ? "booking"
                          : "bookings"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-end gap-1.5">
                  <Link
                    href={`${adminRoutes.managers}${buildQueryString({
                      search: manager.email,
                    })}`}
                    className={cn(
                      adminButtonVariants({ variant: "secondary", size: "sm" })
                    )}
                  >
                    View
                  </Link>
                  {manager.approvalStatus !== "approved" ? (
                    <AdminButton
                      variant="success-soft"
                      size="sm"
                      loading={isApproving}
                      disabled={busy && !isApproving}
                      onClick={() => onApprove(manager)}
                    >
                      {isApproving ? null : (
                        <Check aria-hidden="true" className="size-3.5" />
                      )}
                      Approve
                    </AdminButton>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </SectionCard>
  )
}
