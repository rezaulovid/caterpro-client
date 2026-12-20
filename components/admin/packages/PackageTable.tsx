"use client"

import { Eye, EyeOff, Loader2, Pencil, Star } from "lucide-react"

import { getPackageStatusTone } from "@/constants/admin"
import {
  formatDate,
  formatNumber,
  formatTaka,
  getPackageStatusLabel,
} from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminPackage } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "../ui/Table"
import { Thumbnail } from "../ui/Thumbnail"

export interface PackageTableProps {
  packages: readonly AdminPackage[]
  onView: (pkg: AdminPackage) => void
  onEdit: (pkg: AdminPackage) => void
  onToggleVisibility: (pkg: AdminPackage) => void
  togglingId?: string | null
}

/** Moderation rows for every package, including hidden and archived ones. */
export function PackageTable({
  packages,
  onView,
  onEdit,
  onToggleVisibility,
  togglingId = null,
}: PackageTableProps) {
  return (
    <table className={cn(tableClasses, "min-w-[1120px]")}>
      <thead className={theadClasses}>
        <tr>
          <th className={thClasses}>Package</th>
          <th className={thClasses}>Manager</th>
          <th className={cn(thClasses, "text-right")}>Price</th>
          <th className={thClasses}>Visibility</th>
          <th className={thClasses}>Status</th>
          <th className={thClasses}>Updated</th>
          <th className={cn(thClasses, "text-right")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {packages.map((pkg) => {
          const busy = togglingId !== null
          const isToggling = togglingId === pkg.id
          return (
            <tr key={pkg.id} className={trClasses}>
              <td className={tdClasses}>
                <div className="flex items-center gap-3">
                  <Thumbnail
                    src={pkg.image}
                    alt={pkg.name}
                    className="size-12 rounded-xl"
                  />
                  <div className="min-w-0 max-w-[240px]">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-admin-ink">
                      <span className="truncate" title={pkg.name}>
                        {pkg.name}
                      </span>
                      {pkg.featured ? (
                        <Star
                          aria-label="Featured package"
                          className="size-3.5 shrink-0 fill-admin-orange text-admin-orange"
                        />
                      ) : null}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-admin-muted">
                      {pkg.category}
                    </p>
                  </div>
                </div>
              </td>
              <td className={tdClasses}>
                <p className="max-w-[160px] truncate text-[13px] font-medium text-admin-ink">
                  {pkg.manager?.name ?? (
                    <span className="text-admin-muted">Unassigned</span>
                  )}
                </p>
                {pkg.manager?.email ? (
                  <p className="max-w-[160px] truncate text-[11px] text-admin-muted">
                    {pkg.manager.email}
                  </p>
                ) : null}
              </td>
              <td className={cn(tdClasses, "text-right whitespace-nowrap")}>
                <p className="text-[13px] font-semibold tabular-nums text-admin-ink">
                  {formatTaka(pkg.pricePerPerson)}
                  <span className="text-[11px] font-medium text-admin-muted">
                    {" "}
                    / person
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-admin-muted">
                  Min {formatNumber(pkg.minimumGuests)} guests
                </p>
              </td>
              <td className={tdClasses}>
                <StatusBadge
                  tone={pkg.isVisible ? "success" : "neutral"}
                  dot
                >
                  {pkg.isVisible ? "Visible" : "Hidden"}
                </StatusBadge>
              </td>
              <td className={tdClasses}>
                <StatusBadge tone={getPackageStatusTone(pkg.status)} dot>
                  {getPackageStatusLabel(pkg.status)}
                </StatusBadge>
                {pkg.featured ? (
                  <p className="mt-1.5 text-[10.5px] font-semibold text-[#a9551c]">
                    Featured
                  </p>
                ) : null}
              </td>
              <td className={cn(tdClasses, "whitespace-nowrap text-admin-muted")}>
                {formatDate(pkg.updatedAt)}
              </td>
              <td className={tdClasses}>
                <div className="flex items-center justify-end gap-1.5">
                  <AdminButton
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`View ${pkg.name}`}
                    title="View details"
                    onClick={() => onView(pkg)}
                  >
                    <Eye aria-hidden="true" className="size-4" />
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    size="icon-sm"
                    aria-label={`Edit ${pkg.name}`}
                    title="Edit package"
                    onClick={() => onEdit(pkg)}
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                  </AdminButton>
                  <AdminButton
                    variant="secondary"
                    size="icon-sm"
                    aria-label={
                      pkg.isVisible
                        ? `Hide ${pkg.name} from customers`
                        : `Show ${pkg.name} to customers`
                    }
                    title={pkg.isVisible ? "Hide from customers" : "Show to customers"}
                    disabled={busy}
                    onClick={() => onToggleVisibility(pkg)}
                  >
                    {isToggling ? (
                      <Loader2
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    ) : pkg.isVisible ? (
                      <EyeOff aria-hidden="true" className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" className="size-4" />
                    )}
                  </AdminButton>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
