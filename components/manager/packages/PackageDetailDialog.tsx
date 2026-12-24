"use client"

import {
  Archive,
  Eye,
  EyeOff,
  Info,
  Pencil,
  Tag,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { Modal } from "@/components/admin/ui/Modal"
import { EmptyState } from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { Thumbnail } from "@/components/admin/ui/Thumbnail"
import { getPackageStatusTone } from "@/constants/admin"
import { formatDateTime, formatNumber, formatTaka } from "@/lib/admin-format"
import type { AdminPackage } from "@/types/admin"

export interface PackageDetailDialogProps {
  pkg: AdminPackage | null
  onOpenChange: (open: boolean) => void
  onEdit?: (pkg: AdminPackage) => void
}

function AvailabilityBadge({ pkg }: { pkg: AdminPackage }) {
  if (pkg.status === "archived") {
    return (
      <StatusBadge tone="neutral" dot>
        Archived
      </StatusBadge>
    )
  }
  return pkg.isVisible ? (
    <StatusBadge tone="success" dot>
      Available on website
    </StatusBadge>
  ) : (
    <StatusBadge tone="warning" dot>
      Hidden from website
    </StatusBadge>
  )
}

/** Read-only package preview with pricing, visibility and embedded menu items. */
export function PackageDetailDialog({
  pkg,
  onOpenChange,
  onEdit,
}: PackageDetailDialogProps) {
  const archived = pkg?.status === "archived"

  return (
    <Modal
      open={pkg !== null}
      onOpenChange={onOpenChange}
      title={pkg?.name ?? "Package details"}
      description="Package information, fixed pricing and the embedded menu items customers see when booking."
      size="xl"
      footer={
        <>
          {pkg && onEdit && !archived ? (
            <AdminButton variant="primary" onClick={() => onEdit(pkg)}>
              <Pencil aria-hidden="true" className="size-4" />
              Edit Package
            </AdminButton>
          ) : null}
          <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </AdminButton>
        </>
      }
    >
      {pkg ? (
        <div className="space-y-5">
          {archived ? (
            <InfoNotice
              tone="warning"
              icon={<Archive aria-hidden="true" className="size-4" />}
            >
              <span className="font-semibold">Archived package.</span> This
              package has booking history and is kept as a read-only record so
              past bookings remain intact. It is hidden from customers and can
              no longer be edited or deleted.
            </InfoNotice>
          ) : null}

          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row">
            <Thumbnail
              src={pkg.image}
              alt={pkg.name}
              className="h-28 w-full rounded-2xl sm:w-40"
              iconClassName="size-6"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="forest">{pkg.category}</StatusBadge>
                <AvailabilityBadge pkg={pkg} />
                {pkg.featured ? (
                  <StatusBadge tone="orange">Featured</StatusBadge>
                ) : null}
              </div>
              <h3 className="mt-2 font-display text-xl leading-snug font-semibold text-admin-ink">
                {pkg.name}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Price / person
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-admin-ink">
                    {formatTaka(pkg.pricePerPerson)}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Minimum guests
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-admin-ink">
                    {formatNumber(pkg.minimumGuests)}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                    Menu items
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums text-admin-ink">
                    {formatNumber(pkg.menuItems.length)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-admin-muted">
                Created {formatDateTime(pkg.createdAt)} · Updated{" "}
                {formatDateTime(pkg.updatedAt)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              <Info aria-hidden="true" className="size-3.5" />
              Description
            </h4>
            <p className="rounded-2xl border border-admin-line p-4 text-[13px] leading-relaxed whitespace-pre-line text-admin-ink">
              {pkg.description}
            </p>
          </div>

          {pkg.additionalInfo ? (
            <div className="space-y-2">
              <h4 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                <Tag aria-hidden="true" className="size-3.5" />
                Additional information
              </h4>
              <p className="rounded-2xl border border-admin-line p-4 text-[13px] leading-relaxed whitespace-pre-line text-admin-ink">
                {pkg.additionalInfo}
              </p>
            </div>
          ) : null}

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h4 className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                <UtensilsCrossed aria-hidden="true" className="size-3.5" />
                Included menu items
              </h4>
              <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
                {pkg.menuItems.length}
              </span>
            </div>
            {pkg.menuItems.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="No menu items"
                description="Edit the package to add the dishes included in this package."
                compact
              />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {pkg.menuItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl border border-admin-line bg-admin-cream/20 p-3"
                  >
                    <Thumbnail
                      src={item.image}
                      alt={item.name}
                      className="size-12 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-admin-ink">
                        {item.name}
                      </p>
                      <StatusBadge tone="neutral" className="mt-1">
                        {item.foodCategory}
                      </StatusBadge>
                      {item.description ? (
                        <p className="mt-1.5 text-xs leading-relaxed text-admin-muted">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Meta badges row for quick scanning */}
          <div className="flex flex-wrap gap-2 border-t border-admin-line pt-4 text-[11px] text-admin-muted">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-cream px-2.5 py-1">
              <Wallet aria-hidden="true" className="size-3.5" />
              {formatTaka(pkg.pricePerPerson)} per person
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-cream px-2.5 py-1">
              <Users aria-hidden="true" className="size-3.5" />
              Minimum {formatNumber(pkg.minimumGuests)} guests
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-cream px-2.5 py-1">
              {pkg.isVisible && pkg.status !== "archived" ? (
                <Eye aria-hidden="true" className="size-3.5" />
              ) : (
                <EyeOff aria-hidden="true" className="size-3.5" />
              )}
              {getPackageStatusTone(pkg.status) === "success"
                ? "Published"
                : pkg.status === "archived"
                  ? "Archived"
                  : pkg.status === "draft"
                    ? "Draft"
                    : "Hidden"}
            </span>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
