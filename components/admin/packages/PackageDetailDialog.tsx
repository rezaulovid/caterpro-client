"use client"

import {
  CalendarClock,
  Eye,
  EyeOff,
  Pencil,
  Star,
  Trash2,
  UtensilsCrossed,
} from "lucide-react"

import { getPackageStatusTone } from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import {
  formatDateTime,
  formatNumber,
  formatTaka,
  getPackageStatusLabel,
} from "@/lib/admin-format"
import type { AdminPackage } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "../ui/Detail"
import { Modal } from "../ui/Modal"
import { EmptyState, ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"
import { Thumbnail } from "../ui/Thumbnail"

export interface PackageDetailDialogProps {
  packageId: string | null
  onOpenChange: (open: boolean) => void
  onEdit: (pkg: AdminPackage) => void
  onDelete: (pkg: AdminPackage) => void
  onToggleVisibility: (pkg: AdminPackage) => void
}

function isUsableImage(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  )
}

function DetailSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="space-y-2">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-3.5 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-16 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-40 rounded-2xl" />
      <span className="sr-only">Loading package details…</span>
    </div>
  )
}

/**
 * Full package record for moderators: hero image, pricing, menu, gallery and
 * visibility controls. Destructive / edit actions hand control back to the
 * parent view, which owns the confirmation and form dialogs.
 */
export function PackageDetailDialog({
  packageId,
  onOpenChange,
  onEdit,
  onDelete,
  onToggleVisibility,
}: PackageDetailDialogProps) {
  const open = packageId !== null
  const { data, error, isLoading, refresh } = useAdminQuery<AdminPackage>(
    packageId ? `/packages/${encodeURIComponent(packageId)}` : null
  )

  const footer = (
    <>
      <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
        Close
      </AdminButton>
      {data ? (
        <>
          <AdminButton
            variant="danger-soft"
            onClick={() => onDelete(data)}
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Delete
          </AdminButton>
          <AdminButton
            variant="secondary"
            onClick={() => onToggleVisibility(data)}
          >
            {data.isVisible ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
            {data.isVisible ? "Hide" : "Show"}
          </AdminButton>
          <AdminButton onClick={() => onEdit(data)}>
            <Pencil aria-hidden="true" className="size-4" />
            Edit package
          </AdminButton>
        </>
      ) : null}
    </>
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={data?.name ?? "Package details"}
      description="Review the package as customers see it, along with its moderation state."
      size="xl"
      footer={footer}
    >
      {isLoading && !data ? (
        <DetailSkeleton />
      ) : error && !data ? (
        <ErrorState
          compact
          title="We couldn’t load this package"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5" aria-busy={isLoading}>
          {/* Hero */}
          <div className="relative h-48 w-full overflow-hidden rounded-2xl bg-admin-cream sm:h-56">
            {isUsableImage(data.image) ? (
              <Thumbnail
                src={data.image}
                alt={data.name}
                className="h-full w-full rounded-none ring-0 [&>img]:object-cover"
                iconClassName="size-7"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-admin-muted">
                <UtensilsCrossed aria-hidden="true" className="size-8" />
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 bg-gradient-to-t from-admin-ink/70 via-admin-ink/20 to-transparent px-4 pt-10 pb-3.5">
              <div className="min-w-0">
                <p className="text-[10.5px] font-bold tracking-[0.16em] text-white/80 uppercase">
                  {data.category}
                </p>
                <p className="font-display text-xl leading-snug font-semibold text-white">
                  {data.name}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusBadge tone={getPackageStatusTone(data.status)} dot>
                  {getPackageStatusLabel(data.status)}
                </StatusBadge>
                <StatusBadge tone={data.isVisible ? "success" : "neutral"} dot>
                  {data.isVisible ? "Visible" : "Hidden"}
                </StatusBadge>
                {data.featured ? (
                  <StatusBadge tone="orange">
                    <Star aria-hidden="true" className="size-3 fill-current" />
                    Featured
                  </StatusBadge>
                ) : null}
              </div>
            </div>
          </div>

          {/* Quick facts */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                Price per person
              </p>
              <p className="mt-1 font-display text-[17px] leading-tight font-bold text-admin-ink">
                {formatTaka(data.pricePerPerson)}
              </p>
            </div>
            <div className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                Minimum guests
              </p>
              <p className="mt-1 font-display text-[17px] leading-tight font-bold text-admin-ink">
                {formatNumber(data.minimumGuests)}
              </p>
            </div>
            <div className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                Menu items
              </p>
              <p className="mt-1 font-display text-[17px] leading-tight font-bold text-admin-ink">
                {formatNumber(data.menuItems.length)}
              </p>
            </div>
            <div className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5">
              <p className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                Gallery images
              </p>
              <p className="mt-1 font-display text-[17px] leading-tight font-bold text-admin-ink">
                {formatNumber(data.gallery.length)}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              Description
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-admin-ink">
              {data.description}
            </p>
          </div>

          {/* Menu */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              Menu items
            </h3>
            {data.menuItems.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="No menu items"
                description="This package does not list any dishes yet."
                compact
              />
            ) : (
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {data.menuItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-xl border border-admin-line/85 bg-admin-cream/25 px-3.5 py-3"
                  >
                    <Thumbnail
                      src={item.image}
                      alt={item.name}
                      className="size-10 rounded-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-admin-ink">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-admin-orange">
                        {item.foodCategory}
                      </p>
                      {item.description ? (
                        <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                          {item.description}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Gallery */}
          {data.gallery.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                Gallery
              </h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {data.gallery.map((image, index) => (
                  <Thumbnail
                    key={`${image}-${index}`}
                    src={image}
                    alt={`${data.name} gallery image ${index + 1}`}
                    className="aspect-[4/3] h-auto w-full rounded-xl"
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* Additional info + metadata */}
          <div className="rounded-2xl border border-admin-line p-4">
            <DetailGrid>
              <DetailItem label="Additional information" full>
                {data.additionalInfo ? (
                  <span className="whitespace-pre-line">
                    {data.additionalInfo}
                  </span>
                ) : (
                  <DetailEmpty />
                )}
              </DetailItem>
              <DetailItem label="Catering manager">
                {data.manager?.name ?? <DetailEmpty />}
              </DetailItem>
              <DetailItem label="Manager email">
                {data.manager?.email ? (
                  <span className="break-all">{data.manager.email}</span>
                ) : (
                  <DetailEmpty />
                )}
              </DetailItem>
              <DetailItem label="Category">{data.category}</DetailItem>
              <DetailItem label="Category slug">{data.categorySlug}</DetailItem>
              <DetailItem label="Created">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock aria-hidden="true" className="size-3.5 text-admin-muted" />
                  {formatDateTime(data.createdAt)}
                </span>
              </DetailItem>
              <DetailItem label="Last updated">
                {formatDateTime(data.updatedAt)}
              </DetailItem>
            </DetailGrid>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
