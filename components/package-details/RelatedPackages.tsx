import { PackageSearch } from "lucide-react"

import { ServicePackageCard } from "@/components/catering-services/ServicePackageCard"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { ServicePackagesResult } from "@/types/catering-services"
import type { CustomerPackage } from "@/types/customer"

export interface RelatedPackagesProps {
  cateringPackage: CustomerPackage
  result: ServicePackagesResult
}

export function RelatedPackages({
  cateringPackage,
  result,
}: RelatedPackagesProps) {
  const related = result.ok
    ? result.data.filter((item) => item.id !== cateringPackage.id).slice(0, 3)
    : []

  return (
    <section className="bg-brand-cream/55 py-10 sm:py-14">
      <Container>
        <SectionHeading
          title={`More ${cateringPackage.category.toLowerCase()} packages`}
          description="Explore other packages in the same category."
        />
        {!result.ok ? (
          <p role="status" className="mt-6 text-center text-sm text-brand-muted">
            Related packages are temporarily unavailable.
          </p>
        ) : related.length === 0 ? (
          <div className="mx-auto mt-7 flex max-w-xl flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-white/70 px-5 py-8 text-center">
            <PackageSearch
              aria-hidden="true"
              className="size-6 text-brand-green"
            />
            <p className="mt-3 text-sm text-brand-muted">
              There are no other published packages in this category yet.
            </p>
          </div>
        ) : (
          <ul className="mt-7 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-9 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.id} className="flex">
                <ServicePackageCard cateringPackage={item} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
