"use client"

import { CalendarCheck, Check, Package, UserCheck, UserX, X } from "lucide-react"

import {
  getApprovalTone,
  getBookingStatusTone,
  getPackageStatusTone,
  getPaymentStatusTone,
  getRoleTone,
} from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import {
  formatDate,
  formatNumber,
  formatTaka,
  getApprovalLabel,
  getPackageStatusLabel,
  getRoleLabel,
} from "@/lib/admin-format"
import type { AdminManagerDetail } from "@/types/admin"

import { Avatar } from "../ui/Avatar"
import { AdminButton } from "../ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "../ui/Detail"
import { Modal } from "../ui/Modal"
import { EmptyState, ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"
import { Thumbnail } from "../ui/Thumbnail"
import type { ManagerAction, ManagerActionTarget } from "./types"

export interface ManagerDetailDialogProps {
  managerId: string | null
  onOpenChange: (open: boolean) => void
  onAction: (action: ManagerAction, manager: ManagerActionTarget) => void
}

function SectionHeading({
  title,
  count,
}: {
  title: string
  count?: number
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
        {title}
      </h3>
      {typeof count === "number" ? (
        <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
          {count}
        </span>
      ) : null}
    </div>
  )
}

function ManagerDetailSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="flex items-start gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4">
        <Skeleton className="size-20 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-3.5 w-56" />
          <Skeleton className="h-5 w-36 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-20 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-2xl" />
      <span className="sr-only">Loading manager details…</span>
    </div>
  )
}

/** Full manager record: profile, stats, packages and recent bookings. */
export function ManagerDetailDialog({
  managerId,
  onOpenChange,
  onAction,
}: ManagerDetailDialogProps) {
  const open = managerId !== null
  const { data, error, isLoading, refresh } =
    useAdminQuery<AdminManagerDetail>(
      managerId ? `/managers/${encodeURIComponent(managerId)}` : null
    )

  function runAction(action: ManagerAction) {
    if (!data) return
    onAction(action, {
      id: data.id,
      name: data.name,
      email: data.email,
      approvalStatus: data.approvalStatus,
      isActive: data.isActive,
    })
  }

  const footer = (
    <>
      <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
        Close
      </AdminButton>
      {data ? (
        <>
          {data.approvalStatus !== "rejected" ? (
            <AdminButton
              variant="danger-soft"
              onClick={() => runAction("reject")}
            >
              <X aria-hidden="true" className="size-4" />
              Reject
            </AdminButton>
          ) : null}
          {data.approvalStatus !== "approved" ? (
            <AdminButton onClick={() => runAction("approve")}>
              <Check aria-hidden="true" className="size-4" />
              Approve
            </AdminButton>
          ) : null}
          {data.isActive ? (
            <AdminButton
              variant="danger"
              onClick={() => runAction("deactivate")}
            >
              <UserX aria-hidden="true" className="size-4" />
              Deactivate
            </AdminButton>
          ) : (
            <AdminButton onClick={() => runAction("activate")}>
              <UserCheck aria-hidden="true" className="size-4" />
              Activate
            </AdminButton>
          )}
        </>
      ) : null}
    </>
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={data?.name ?? "Manager details"}
      description="Full profile, package catalogue and recent bookings for this catering manager."
      size="xl"
      footer={footer}
    >
      {isLoading && !data ? (
        <ManagerDetailSkeleton />
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load this manager"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5" aria-busy={isLoading}>
          {/* Identity */}
          <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-start">
            <Avatar name={data.name} image={data.image} size="xl" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl leading-snug font-semibold text-admin-ink">
                {data.name}
              </p>
              <p className="mt-0.5 text-xs break-all text-admin-muted">
                {data.email}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={getRoleTone("manager")}>
                  {getRoleLabel("manager")}
                </StatusBadge>
                <StatusBadge tone={getApprovalTone(data.approvalStatus)} dot>
                  {getApprovalLabel(data.approvalStatus)}
                </StatusBadge>
                <StatusBadge tone={data.isActive ? "success" : "neutral"} dot>
                  {data.isActive ? "Active account" : "Inactive account"}
                </StatusBadge>
                <span className="text-[11px] text-admin-muted">
                  Joined {formatDate(data.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Packages", value: formatNumber(data.stats.totalPackages) },
              { label: "Bookings", value: formatNumber(data.stats.totalBookings) },
              {
                label: "Completed events",
                value: formatNumber(data.stats.completedEvents),
              },
              {
                label: "Awaiting payment",
                value: formatNumber(data.stats.awaitingPayment),
              },
              { label: "Revenue", value: formatTaka(data.stats.revenue) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5"
              >
                <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                  {item.label}
                </p>
                <p className="mt-1 font-display text-[17px] leading-tight font-bold break-words text-admin-ink">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          {/* Business & contact */}
          <div className="space-y-3">
            <SectionHeading title="Business & contact" />
            <div className="rounded-2xl border border-admin-line p-4">
              <DetailGrid>
                <DetailItem label="Business name">
                  {data.managerProfile?.businessName ?? <DetailEmpty />}
                </DetailItem>
                <DetailItem label="Contact number">
                  {data.managerProfile?.contactNumber ?? <DetailEmpty />}
                </DetailItem>
                <DetailItem label="Phone">
                  {data.phone ?? <DetailEmpty />}
                </DetailItem>
                <DetailItem label="Address">
                  {data.address ?? <DetailEmpty />}
                </DetailItem>
                <DetailItem label="Business address" full>
                  {data.managerProfile?.address ?? <DetailEmpty />}
                </DetailItem>
              </DetailGrid>
              {data.managerProfile?.description ? (
                <div className="mt-4 border-t border-admin-line pt-4">
                  <p className="text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                    About the business
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-admin-ink">
                    {data.managerProfile.description}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Packages */}
          <div className="space-y-3">
            <SectionHeading title="Packages" count={data.packages.length} />
            {data.packages.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No packages yet"
                description="This manager has not created any catering packages."
                compact
              />
            ) : (
              <ul className="space-y-2">
                {data.packages.map((pkg) => (
                  <li
                    key={pkg.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-admin-line/85 px-3 py-2.5"
                  >
                    <Thumbnail
                      src={pkg.image}
                      alt={pkg.name}
                      className="size-10 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-admin-ink">
                        {pkg.name}
                      </p>
                      <p className="truncate text-[11px] text-admin-muted">
                        {pkg.category} · Min {formatNumber(pkg.minimumGuests)}{" "}
                        guests
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                      <StatusBadge tone={getPackageStatusTone(pkg.status)}>
                        {getPackageStatusLabel(pkg.status)}
                      </StatusBadge>
                      {!pkg.isVisible ? (
                        <StatusBadge tone="neutral">Hidden</StatusBadge>
                      ) : null}
                      {pkg.featured ? (
                        <StatusBadge tone="orange">Featured</StatusBadge>
                      ) : null}
                      <span className="text-xs font-semibold whitespace-nowrap tabular-nums text-admin-ink">
                        {formatTaka(pkg.pricePerPerson)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bookings */}
          <div className="space-y-3">
            <SectionHeading title="Recent bookings" count={data.bookings.length} />
            {data.bookings.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="No bookings yet"
                description="Bookings for this manager’s packages will appear here."
                compact
              />
            ) : (
              <ul className="space-y-2">
                {data.bookings.map((booking) => (
                  <li
                    key={booking.id}
                    className="rounded-xl border border-admin-line/85 px-3 py-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold text-admin-ink">
                        {booking.bookingNumber}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge
                          tone={getBookingStatusTone(booking.status)}
                          dot
                        >
                          {booking.status}
                        </StatusBadge>
                        <StatusBadge
                          tone={getPaymentStatusTone(booking.paymentStatus)}
                        >
                          {booking.paymentStatus}
                        </StatusBadge>
                      </div>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-admin-muted">
                      {booking.customer.name} · {booking.package.name} ·{" "}
                      {formatDate(booking.eventDate)} ·{" "}
                      <span className="font-semibold tabular-nums text-admin-ink">
                        {formatTaka(booking.totalAmount)}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
