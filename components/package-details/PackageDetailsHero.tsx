import Link from "next/link"
import { ArrowLeft, ChevronRight } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { getCateringServiceHref, routes } from "@/constants/navigation"
import type { CustomerPackage } from "@/types/customer"

export interface PackageDetailsHeroProps {
  cateringPackage: CustomerPackage
}

export function PackageDetailsHero({
  cateringPackage,
}: PackageDetailsHeroProps) {
  const serviceHref = getCateringServiceHref(cateringPackage.categorySlug)

  return (
    <section className="bg-brand-cream py-8 sm:py-12 lg:py-16">
      <Container>
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-muted sm:text-sm">
            <li>
              <Link
                href={routes.home}
                className="rounded-sm hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link
                href={serviceHref}
                className="rounded-sm hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                {cateringPackage.category}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li className="text-brand-green" aria-current="page">
              {cateringPackage.name}
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <Link
            href={serviceHref}
            className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-brand-green transition-colors hover:text-brand-terracotta-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to {cateringPackage.category}
          </Link>
          <p className="mt-5 text-xs font-bold tracking-[0.18em] text-brand-terracotta-dark uppercase">
            Catering Package
          </p>
          <h1 className="mt-3 font-display text-[2.4rem] leading-[1.08] font-bold tracking-[-0.02em] text-brand-green text-balance sm:text-5xl">
            {cateringPackage.name}
          </h1>
          <div className="mt-6 flex flex-wrap gap-3">
            <ActionLink href="#booking-options" size="lg">
              Book This Package
            </ActionLink>
            <ActionLink href="#package-menu" variant="outline" size="lg">
              View Included Menu
            </ActionLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
