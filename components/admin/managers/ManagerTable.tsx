"use client"

import { Check, Eye, UserCheck, UserX } from "lucide-react"

import { getApprovalTone } from "@/constants/admin"
import {
  formatDate,
  formatNumber,
  formatTaka,
  getApprovalLabel,
  getRoleLabel,
} from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminManager } from "@/types/admin"

import { Avatar } from "../ui/Avatar"
import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "../ui/Table"
import type { ManagerAction, ManagerActionTarget } from "./types"

export interface ManagerTableProps {
  managers: readonly AdminManager[]
  onView: (manager: AdminManager) => void
  onAction: (action: ManagerAction, manager: ManagerActionTarget) => void
}

function toTarget(manager: AdminManager): ManagerActionTarget {
  return {
    id: manager.id,
    name: manager.name,
    email: manager.email,
    approvalStatus: manager.approvalStatus,
    isActive: manager.isActive,
  }
}

/** Catering manager directory rows with approval and account moderation actions. */
export function ManagerTable({ managers, onView, onAction }: ManagerTableProps) {
  return (
    <table className={cn(tableClasses, "min-w-[1080px]")}>
      <thead className={theadClasses}>
        <tr>
          <th className={thClasses}>Manager</th>
          <th className={thClasses}>Business</th>
          <th className={thClasses}>Approval</th>
          <th className={thClasses}>Account</th>
          <th className={cn(thClasses, "text-right")}>Bookings</th>
          <th className={cn(thClasses, "text-right")}>Revenue</th>
          <th className={cn(thClasses, "text-right")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {managers.map((manager) => {
          const target = toTarget(manager)
          return (
            <tr key={manager.id} className={trClasses}>
              <td className={tdClasses}>
                <div className="flex items-center gap-3">
                  <Avatar name={manager.name} image={manager.image} size="md" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-admin-ink">
                      <span className="truncate">{manager.name}</span>
                      {!manager.isActive ? (
                        <span className="text-[10px] font-bold tracking-wide text-admin-muted uppercase">
                          Inactive
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11px] text-admin-muted">
                      {manager.email}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-admin-muted">
                      Joined {formatDate(manager.createdAt)}
                    </p>
                  </div>
                </div>
              </td>
              <td className={tdClasses}>
                <p className="max-w-[190px] truncate text-[13px] font-medium text-admin-ink">
                  {manager.managerProfile?.businessName ?? "Not provided"}
                </p>
                <p className="mt-0.5 max-w-[190px] truncate text-[11px] text-admin-muted">
                  {manager.managerProfile?.contactNumber ??
                    manager.phone ??
                    "No contact number"}
                </p>
              </td>
              <td className={tdClasses}>
                <StatusBadge tone={getApprovalTone(manager.approvalStatus)} dot>
                  {getApprovalLabel(manager.approvalStatus)}
                </StatusBadge>
                <p className="mt-1.5 text-[10.5px] text-admin-muted">
                  {getRoleLabel("manager")} · {manager.stats.totalPackages}{" "}
                  {manager.stats.totalPackages === 1 ? "package" : "packages"}
                </p>
              </td>
              <td className={tdClasses}>
                <StatusBadge
                  tone={manager.isActive ? "success" : "neutral"}
                  dot
                >
                  {manager.isActive ? "Active" : "Inactive"}
                </StatusBadge>
              </td>
              <td className={cn(tdClasses, "text-right whitespace-nowrap")}>
                <p className="text-[13px] font-semibold tabular-nums text-admin-ink">
                  {formatNumber(manager.stats.totalBookings)}
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-admin-muted">
                  {formatNumber(manager.stats.completedEvents)} completed
                </p>
              </td>
              <td className={cn(tdClasses, "text-right whitespace-nowrap")}>
                <p className="text-[13px] font-semibold tabular-nums text-admin-ink">
                  {formatTaka(manager.stats.revenue)}
                </p>
                {manager.stats.awaitingPayment > 0 ? (
                  <p className="mt-0.5 text-[11px] tabular-nums text-admin-muted">
                    {formatNumber(manager.stats.awaitingPayment)} awaiting payment
                  </p>
                ) : null}
              </td>
              <td className={tdClasses}>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    aria-label={`View ${manager.name}`}
                    onClick={() => onView(manager)}
                  >
                    <Eye aria-hidden="true" className="size-3.5" />
                    View
                  </AdminButton>
                  {manager.approvalStatus !== "approved" ? (
                    <AdminButton
                      variant="success-soft"
                      size="sm"
                      aria-label={`Approve ${manager.name}`}
                      onClick={() => onAction("approve", target)}
                    >
                      <Check aria-hidden="true" className="size-3.5" />
                      Approve
                    </AdminButton>
                  ) : null}
                  {manager.isActive ? (
                    <AdminButton
                      variant="danger-soft"
                      size="sm"
                      aria-label={`Deactivate ${manager.name}`}
                      onClick={() => onAction("deactivate", target)}
                    >
                      <UserX aria-hidden="true" className="size-3.5" />
                      Deactivate
                    </AdminButton>
                  ) : (
                    <AdminButton
                      variant="success-soft"
                      size="sm"
                      aria-label={`Activate ${manager.name}`}
                      onClick={() => onAction("activate", target)}
                    >
                      <UserCheck aria-hidden="true" className="size-3.5" />
                      Activate
                    </AdminButton>
                  )}
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
