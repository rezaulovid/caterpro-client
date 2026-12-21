import { BadgeCheck, Tag } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { CustomerPackage } from "@/types/customer"

export interface PackageInformationProps {
  cateringPackage: CustomerPackage
}

export function PackageInformation({
  cateringPackage,
}: PackageInformationProps) {
  return (
    <section className="bg-white py-10 sm:py-14">
      <Container>
        <div className="max-w-4xl">
          <SectionHeading
            align="left"
            title="Package information"
            description="Review the package details and included service information before sending a booking request."
          />
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1.5 text-xs font-semibold text-brand-green">
              <Tag aria-hidden="true" className="size-3.5" />
              {cateringPackage.category}
            </span>
            {cateringPackage.featured ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-terracotta/10 px-3 py-1.5 text-xs font-semibold text-brand-terracotta-dark">
                <BadgeCheck aria-hidden="true" className="size-3.5" />
                Featured package
              </span>
            ) : null}
          </div>
          <p className="mt-5 text-sm leading-relaxed whitespace-pre-line text-brand-muted sm:text-base">
            {cateringPackage.description}
          </p>
          {cateringPackage.additionalInfo ? (
            <div className="mt-5 rounded-2xl border border-brand-border bg-brand-cream/45 p-4 sm:p-5">
              <h3 className="font-display text-lg font-semibold text-brand-green">
                Additional information
              </h3>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-brand-muted">
                {cateringPackage.additionalInfo}
              </p>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  )
}
