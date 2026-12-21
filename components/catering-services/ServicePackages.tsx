import { PackageSearch, TriangleAlert } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type {
  CateringServiceContent,
  ServicePackagesResult,
} from "@/types/catering-services"

import { ServicePackageCard } from "./ServicePackageCard"

export interface ServicePackagesProps {
  content: CateringServiceContent
  result: ServicePackagesResult
}

export function ServicePackages({ content, result }: ServicePackagesProps) {
  return (
    <section
      id="available-packages"
      aria-labelledby="service-packages-heading"
      className="scroll-mt-24 bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <SectionHeading
          id="service-packages-heading"
          title={`Available ${content.title.toLowerCase()} packages`}
          description="Compare package menus, guest minimums, and per-person pricing. All packages shown here belong to this service category."
        />

        {!result.ok ? (
          <div
            role="alert"
            className="mx-auto mt-8 flex max-w-2xl items-start gap-4 rounded-2xl border border-brand-terracotta/25 bg-brand-cream/55 p-5 sm:mt-10 sm:p-6"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark">
              <TriangleAlert aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-semibold text-brand-green">
                Packages are temporarily unavailable
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-brand-muted">
                {result.error}
              </p>
            </div>
          </div>
        ) : result.data.length === 0 ? (
          <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-brand-cream/45 px-6 py-10 text-center sm:mt-10">
            <span className="flex size-12 items-center justify-center rounded-full bg-white text-brand-green shadow-sm">
              <PackageSearch aria-hidden="true" className="size-6" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold text-brand-green">
              No packages published in this category yet
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
              Check back later for packages from CaterPro catering managers.
            </p>
          </div>
        ) : (
          <ul className="mt-8 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-6">
            {result.data.map((cateringPackage) => (
              <li key={cateringPackage.id} className="flex">
                <ServicePackageCard cateringPackage={cateringPackage} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
