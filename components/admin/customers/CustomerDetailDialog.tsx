"use client"

import { CalendarCheck, UserCheck, UserCog, UserX, UsersRound } from "lucide-react"

import {
  getBookingStatusTone,
  getPaymentStatusTone,
  getRoleTone,
} from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import { buildQueryString } from "@/lib/admin-api"
import { formatDate, formatTaka, getRoleLabel } from "@/lib/admin-format"
import type {
  AdminBooking,
  AdminListEnvelope,
  AdminUser,
} from "@/types/admin"

import { Avatar } from "../ui/Avatar"
import { AdminButton } from "../ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "../ui/Detail"
import { InfoNotice } from "../ui/FilterBar"
import { Modal } from "../ui/Modal"
import { EmptyState, ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"

export interface CustomerDetailDialogProps {
  userId: string | null
  currentAdminId: string
  onOpenChange: (open: boolean) => void
  onChangeRole: (user: AdminUser) => void
  onToggleStatus: (user: AdminUser) => void
}

function ProfileSkeleton() {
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
      <Skeleton className="h-44 rounded-2xl" />
      <Skeleton className="h-40 rounded-2xl" />
      <span className="sr-only">Loading account details…</span>
    </div>
  )
}

function BookingHistory({ userId }: { userId: string }) {
  const { data, error, isLoading, refresh } = useAdminQuery<
    AdminListEnvelope<AdminBooking>
  >(
    `/bookings${buildQueryString({
      customerId: userId,
      page: 1,
      limit: 5,
      sort: "newest",
    })}`,
    { raw: true }
  )

  const bookings = data?.data ?? []

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
          Booking history
        </h3>
        {data?.pagination && data.pagination.total > 0 ? (
          <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
            Latest {bookings.length} of {data.pagination.total}
          </span>
        ) : null}
      </div>

      {isLoading && !data ? (
        <div className="space-y-2" aria-busy="true">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <span className="sr-only">Loading booking history…</span>
        </div>
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load booking history"
          message={error}
          onRetry={refresh}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No bookings yet"
          description="Bookings made by this account will appear here."
          compact
        />
      ) : (
        <ul className="space-y-2">
          {bookings.map((booking) => (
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
                {booking.package.name} · {formatDate(booking.eventDate)} ·{" "}
                <span className="font-semibold tabular-nums text-admin-ink">
                  {formatTaka(booking.totalAmount)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Full account record with role management and booking history. */
export function CustomerDetailDialog({
  userId,
  currentAdminId,
  onOpenChange,
  onChangeRole,
  onToggleStatus,
}: CustomerDetailDialogProps) {
  const open = userId !== null
  const { data, error, isLoading, refresh } = useAdminQuery<AdminUser>(
    userId ? `/customers/${encodeURIComponent(userId)}` : null
  )

  const isSelf = Boolean(data && data.id === currentAdminId)

  const footer = (
    <>
      <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
        Close
      </AdminButton>
      {data ? (
        <>
          <AdminButton
            variant="secondary"
            disabled={isSelf}
            title={isSelf ? "You cannot change your own role." : undefined}
            onClick={() => onChangeRole(data)}
          >
            <UserCog aria-hidden="true" className="size-4" />
            Change role
          </AdminButton>
          {data.isActive ? (
            <AdminButton
              variant="danger"
              disabled={isSelf}
              title={isSelf ? "You cannot deactivate your own account." : undefined}
              onClick={() => onToggleStatus(data)}
            >
              <UserX aria-hidden="true" className="size-4" />
              Deactivate
            </AdminButton>
          ) : (
            <AdminButton
              variant="primary"
              disabled={isSelf}
              onClick={() => onToggleStatus(data)}
            >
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
      title={data?.name ?? "Account details"}
      description="Profile, access level and booking history for this CaterPro account."
      size="lg"
      footer={footer}
    >
      {isLoading && !data ? (
        <ProfileSkeleton />
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load this account"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5" aria-busy={isLoading}>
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
                <StatusBadge tone={getRoleTone(data.role)}>
                  {getRoleLabel(data.role)}
                </StatusBadge>
                <StatusBadge tone={data.isActive ? "success" : "neutral"} dot>
                  {data.isActive ? "Active account" : "Inactive account"}
                </StatusBadge>
                {isSelf ? (
                  <StatusBadge tone="forest">Your account</StatusBadge>
                ) : null}
                <span className="text-[11px] text-admin-muted">
                  Joined {formatDate(data.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {isSelf ? (
            <InfoNotice
              tone="forest"
              icon={<UsersRound aria-hidden="true" className="size-4" />}
            >
              This is your own administrator account. For safety, you can’t
              change your own role or deactivate yourself — ask another
              administrator to make those changes.
            </InfoNotice>
          ) : data.role === "admin" ? (
            <InfoNotice
              icon={<UsersRound aria-hidden="true" className="size-4" />}
            >
              Administrator accounts are protected. CaterPro blocks demoting or
              deactivating the last active administrator.
            </InfoNotice>
          ) : null}

          <div className="rounded-2xl border border-admin-line p-4">
            <DetailGrid>
              <DetailItem label="Email address">
                <span className="break-all">{data.email}</span>
              </DetailItem>
              <DetailItem label="Phone">
                {data.phone ?? <DetailEmpty />}
              </DetailItem>
              <DetailItem label="Role">
                {getRoleLabel(data.role)}
              </DetailItem>
              <DetailItem label="Account status">
                {data.isActive ? "Active" : "Inactive"}
              </DetailItem>
              <DetailItem label="Address" full>
                {data.address ?? <DetailEmpty />}
              </DetailItem>
              <DetailItem label="Joined">
                {formatDate(data.createdAt, { withTime: true })}
              </DetailItem>
              <DetailItem label="Last updated">
                {data.updatedAt
                  ? formatDate(data.updatedAt, { withTime: true })
                  : <DetailEmpty />}
              </DetailItem>
            </DetailGrid>
          </div>

          <BookingHistory userId={data.id} />
        </div>
      ) : null}
    </Modal>
  )
}
