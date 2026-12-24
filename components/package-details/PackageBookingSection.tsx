"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, CalendarPlus, Mail, Phone } from "lucide-react"

import { BookingRequestDialog } from "@/components/customer/packages/BookingRequestDialog"
import { ServiceImage } from "@/components/catering-services/ServiceImage"
import { ToastProvider } from "@/components/admin/ui/Toast"
import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { useAuthSession } from "@/hooks/use-auth-session"
import { routes } from "@/constants/navigation"
import type { CustomerPackage } from "@/types/customer"

export interface PackageBookingSectionProps {
  cateringPackage: CustomerPackage
}

export function PackageBookingSection({
  cateringPackage,
}: PackageBookingSectionProps) {
  const { user, isPending } = useAuthSession()
  const [dialogOpen, setDialogOpen] = useState(false)
  const manager = cateringPackage.manager
  const packageBookingHref = `/packages/${encodeURIComponent(cateringPackage.id)}#booking-options`
  const loginHref = `${routes.login}?callbackUrl=${encodeURIComponent(packageBookingHref)}`

  return (
    <section
      id="booking-options"
      className="scroll-mt-24 bg-brand-cream/55 py-10 sm:py-14"
    >
      <Container>
        <div className="grid gap-6 rounded-3xl border border-brand-green/10 bg-white p-5 shadow-[0_18px_40px_-32px_rgba(23,63,53,0.5)] sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)] lg:items-center lg:gap-10 lg:p-9">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-brand-terracotta-dark uppercase">
              Ready to plan your event?
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-brand-green sm:text-3xl">
              Request this package
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand-muted">
              Share your event date, location, guest count, and any special
              instructions. The manager reviews the request before it is
              confirmed. There is no payment due when you submit it.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {isPending ? (
                <span
                  role="status"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-brand-green/10 px-6 text-sm font-semibold text-brand-green"
                >
                  Checking account…
                </span>
              ) : user?.role === "customer" ? (
                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)] transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                >
                  <CalendarPlus aria-hidden="true" className="size-4" />
                  Book This Package
                </button>
              ) : user ? (
                <p className="inline-flex min-h-11 items-center rounded-full bg-brand-cream px-5 text-sm font-medium text-brand-muted">
                  Booking requests are available to customer accounts.
                </p>
              ) : (
                <ActionLink href={loginHref} size="lg">
                  Sign in to book
                  <ArrowRight aria-hidden="true" className="size-4" />
                </ActionLink>
              )}
            </div>
          </div>

          <aside className="rounded-2xl border border-brand-border bg-brand-cream/60 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-brand-green">
                {manager?.avatar ? (
                  <ServiceImage
                    src={manager.avatar}
                    alt=""
                    sizes="48px"
                    className="size-full"
                  />
                ) : (
                  <span aria-hidden="true" className="font-display text-lg font-bold">
                    {manager?.name.slice(0, 1) ?? "C"}
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.13em] text-brand-muted uppercase">
                  Catering manager
                </p>
                <p className="truncate font-semibold text-brand-ink">
                  {manager?.name ?? "CaterPro"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {manager?.email ? (
                <a
                  href={`mailto:${manager.email}`}
                  className="inline-flex min-w-0 items-center gap-1.5 break-all text-xs font-medium text-brand-green hover:text-brand-terracotta-dark"
                >
                  <Mail aria-hidden="true" className="size-3.5 shrink-0" />
                  {manager.email}
                </a>
              ) : null}
              {manager?.phone ? (
                <a
                  href={`tel:${manager.phone}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-green hover:text-brand-terracotta-dark"
                >
                  <Phone aria-hidden="true" className="size-3.5 shrink-0" />
                  {manager.phone}
                </a>
              ) : null}
              {!manager?.email && !manager?.phone ? (
                <Link
                  href={routes.contact}
                  className="text-xs font-semibold text-brand-green underline decoration-brand-green/30 underline-offset-4 hover:text-brand-terracotta-dark"
                >
                  Contact CaterPro about this package
                </Link>
              ) : null}
            </div>
          </aside>
        </div>
      </Container>

      <ToastProvider>
        <BookingRequestDialog
          key={cateringPackage.id}
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          pkg={cateringPackage}
        />
      </ToastProvider>
    </section>
  )
}
