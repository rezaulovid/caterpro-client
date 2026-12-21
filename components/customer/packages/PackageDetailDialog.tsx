"use client"

import { useMemo, useState } from "react"
import {
  BadgeCheck,
  CalendarPlus,
  ChefHat,
  Info,
  ListChecks,
  Mail,
  Phone,
  Tag,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { Modal } from "@/components/admin/ui/Modal"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import type { CustomerPackage } from "@/types/customer"
import { cn } from "@/lib/utils"

import { PackageImage } from "./PackageImage"

export interface PackageDetailDialogProps {
  pkg: CustomerPackage | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestBooking: (pkg: CustomerPackage) => void
}

/**
 * Full package preview: gallery, description, menu items, additional notes,
 * catering manager contact and price summary before requesting a booking.
 */
export function PackageDetailDialog({
  pkg,
  open,
  onOpenChange,
  onRequestBooking,
}: PackageDetailDialogProps) {
  // The parent keys this dialog by package id, so each package opens with its
  // own hero photo selected.
  const [activeImage, setActiveImage] = useState<string | null>(null)

  const gallery = useMemo(() => {
    if (!pkg) return []
    const unique = [pkg.image, ...pkg.gallery].filter(
      (src): src is string => typeof src === "string" && src.trim().length > 0
    )
    return Array.from(new Set(unique))
  }, [pkg])

  if (!pkg) return null

  const heroImage = activeImage ?? pkg.image
  const minimumOrderTotal = pkg.pricePerPerson * pkg.minimumGuests

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={pkg.name}
      description={`${pkg.category} catering package`}
      size="xl"
      footer={
        <>
          <AdminButton variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </AdminButton>
          <AdminButton onClick={() => onRequestBooking(pkg)}>
            <CalendarPlus aria-hidden="true" className="size-4" />
            Request Booking
          </AdminButton>
        </>
      }
    >
      <div className="space-y-5">
        <div className="overflow-hidden rounded-2xl border border-admin-line">
          <PackageImage
            key={heroImage}
            src={heroImage}
            alt={pkg.imageAlt || `${pkg.name} catering package`}
            className="h-56 w-full sm:h-64"
            sizes="(max-width: 896px) 100vw, 800px"
          />
        </div>

        {gallery.length > 1 ? (
          <div className="admin-scroll flex gap-2 overflow-x-auto pb-1">
            {gallery.map((src, index) => {
              const selected = heroImage === src
              return (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(src)}
                  aria-label={`Show photo ${index + 1} of ${pkg.name}`}
                  aria-pressed={selected}
                  className={cn(
                    "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl ring-2 transition-[box-shadow,opacity] focus-visible:outline-none",
                    selected
                      ? "ring-admin-orange"
                      : "opacity-80 ring-transparent hover:opacity-100 focus-visible:ring-admin-forest/40"
                  )}
                >
                  <PackageImage
                    src={src}
                    alt=""
                    className="size-full"
                    sizes="96px"
                  />
                </button>
              )
            })}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge tone="forest">
            <Tag aria-hidden="true" className="size-3" />
            {pkg.category}
          </StatusBadge>
          {pkg.featured ? (
            <StatusBadge tone="orange">Featured package</StatusBadge>
          ) : null}
          {pkg.manager ? (
            <StatusBadge tone="info">
              <BadgeCheck aria-hidden="true" className="size-3" />
              Verified caterer
            </StatusBadge>
          ) : null}
        </div>

        <section aria-label="Package description">
          <h3 className="font-display text-base font-semibold text-admin-ink">
            About this package
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-admin-muted">
            {pkg.description}
          </p>
        </section>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-admin-line bg-admin-cream/45 p-4 sm:grid-cols-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Price per person
            </p>
            <p className="mt-1 font-display text-xl leading-none font-bold text-admin-forest">
              {formatTaka(pkg.pricePerPerson)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Minimum guests
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-admin-ink">
              <UsersRound
                aria-hidden="true"
                className="size-4 text-admin-muted"
              />
              {formatNumber(pkg.minimumGuests)} guests
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Minimum order estimate
            </p>
            <p className="mt-1 text-sm font-semibold text-admin-ink">
              {formatTaka(minimumOrderTotal)}
            </p>
          </div>
          <p className="text-[11px] leading-relaxed text-admin-muted sm:col-span-3">
            Your booking total is always calculated by CaterPro as the package
            price per person × your guest count. Full payment is only collected
            after the event is completed.
          </p>
        </div>

        <DetailGrid>
          <DetailItem label="Catering manager">
            {pkg.manager ? (
              <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ChefHat aria-hidden="true" className="size-4 text-admin-muted" />
                  {pkg.manager.name}
                </span>
                {pkg.manager.phone ? (
                  <a
                    href={`tel:${pkg.manager.phone}`}
                    className="inline-flex items-center gap-1 text-xs text-admin-forest hover:underline"
                  >
                    <Phone aria-hidden="true" className="size-3.5" />
                    {pkg.manager.phone}
                  </a>
                ) : null}
                {pkg.manager.email ? (
                  <a
                    href={`mailto:${pkg.manager.email}`}
                    className="inline-flex items-center gap-1 text-xs text-admin-forest hover:underline"
                  >
                    <Mail aria-hidden="true" className="size-3.5" />
                    {pkg.manager.email}
                  </a>
                ) : null}
              </span>
            ) : (
              <DetailEmpty />
            )}
          </DetailItem>
          <DetailItem label="Menu items">
            {pkg.menuItems.length > 0
              ? `${formatNumber(pkg.menuItems.length)} item${pkg.menuItems.length === 1 ? "" : "s"} included`
              : "Menu shared on request"}
          </DetailItem>
        </DetailGrid>

        <section aria-label="Menu items">
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-admin-ink">
            <UtensilsCrossed
              aria-hidden="true"
              className="size-4 text-admin-forest"
            />
            Menu highlights
          </h3>
          {pkg.menuItems.length === 0 ? (
            <p className="mt-2 rounded-xl border border-dashed border-admin-line bg-admin-cream/35 px-4 py-5 text-center text-sm text-admin-muted">
              This package doesn’t list individual menu items. Add a note to your
              booking request and the catering manager will share the menu.
            </p>
          ) : (
            <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pkg.menuItems.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-admin-line bg-admin-ivory p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-admin-ink">
                      {item.name}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-admin-forest-soft px-2 py-0.5 text-[10px] font-semibold text-admin-forest">
                      <ListChecks aria-hidden="true" className="size-3" />
                      {item.foodCategory}
                    </span>
                  </div>
                  {item.description ? (
                    <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                      {item.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        {pkg.additionalInfo ? (
          <section
            aria-label="Additional information"
            className="rounded-2xl border border-[#c5d9ea] bg-[#f4f9fd] p-4 text-[13px] leading-relaxed text-[#2d5f8a]"
          >
            <h3 className="flex items-center gap-2 font-semibold">
              <Info aria-hidden="true" className="size-4" />
              Additional information
            </h3>
            <p className="mt-1.5 whitespace-pre-line">{pkg.additionalInfo}</p>
          </section>
        ) : null}
      </div>
    </Modal>
  )
}
