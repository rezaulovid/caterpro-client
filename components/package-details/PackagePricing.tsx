import { UsersRound } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { formatBDT } from "@/lib/utils"
import type { CustomerPackage } from "@/types/customer"

export interface PackagePricingProps {
  cateringPackage: CustomerPackage
  maximumGuests?: number
}

export function PackagePricing({
  cateringPackage,
  maximumGuests,
}: PackagePricingProps) {
  const minimumEstimate =
    cateringPackage.pricePerPerson * cateringPackage.minimumGuests

  return (
    <section className="bg-white py-10 sm:py-14">
      <Container>
        <div className="grid gap-6 rounded-3xl border border-brand-green/10 bg-brand-cream/55 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.7fr)] lg:items-center lg:p-9">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-brand-terracotta-dark uppercase">
              Package pricing
            </p>
            <p className="mt-2 font-display text-3xl leading-none font-bold text-brand-green sm:text-4xl">
              {formatBDT(cateringPackage.pricePerPerson)}
              <span className="ml-2 text-sm font-medium text-brand-muted">
                per person
              </span>
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-ink">
              <span className="inline-flex items-center gap-1.5">
                <UsersRound
                  aria-hidden="true"
                  className="size-4 text-brand-terracotta-dark"
                />
                Minimum {cateringPackage.minimumGuests} guests
              </span>
              {maximumGuests ? (
                <span className="inline-flex items-center gap-1.5">
                  <UsersRound
                    aria-hidden="true"
                    className="size-4 text-brand-terracotta-dark"
                  />
                  Maximum {maximumGuests} guests
                </span>
              ) : null}
            </div>
          </div>
          <div className="rounded-2xl border border-brand-border bg-white p-4 sm:p-5">
            <p className="text-[10px] font-bold tracking-[0.14em] text-brand-muted uppercase">
              Minimum guest estimate
            </p>
            <p className="mt-1.5 font-display text-2xl font-bold text-brand-green">
              {formatBDT(minimumEstimate)}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">
              {formatBDT(cateringPackage.pricePerPerson)} ×{" "}
              {cateringPackage.minimumGuests} guests. Final booking totals are
              validated and calculated by CaterPro on the server.
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}
