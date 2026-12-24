import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, RotateCcw, TriangleAlert } from "lucide-react"

import { PackageBookingSection } from "@/components/package-details/PackageBookingSection"
import { PackageDetailsHero } from "@/components/package-details/PackageDetailsHero"
import { PackageImageGallery } from "@/components/package-details/PackageImageGallery"
import { PackageInformation } from "@/components/package-details/PackageInformation"
import { PackageMenuList } from "@/components/package-details/PackageMenuList"
import { PackagePricing } from "@/components/package-details/PackagePricing"
import { RelatedPackages } from "@/components/package-details/RelatedPackages"
import { Container } from "@/components/shared/Container"
import { getPublicServicePackages } from "@/services/catering-services.service"
import { getPublicPackageDetails } from "@/services/package-details.service"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Catering Package Details",
  description:
    "Review catering package menus, pricing, and booking information on CaterPro.",
}

interface PackageDetailsPageProps {
  params: Promise<{ packageId: string }>
}

function PackageLoadError({
  message,
  retryHref,
}: {
  message: string
  retryHref: string
}) {
  return (
    <Container className="py-16 sm:py-24">
      <div
        role="alert"
        className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-brand-terracotta/25 bg-white px-6 py-10 text-center shadow-[0_20px_44px_-32px_rgba(23,63,53,0.45)] sm:px-10"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark">
          <TriangleAlert aria-hidden="true" className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-brand-green">
          Package details are unavailable
        </h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
          {message}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href={retryHref}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-green px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-brand-green/30 px-5 text-sm font-semibold text-brand-green transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Return to CaterPro
          </Link>
        </div>
      </div>
    </Container>
  )
}

export default async function PackageDetailsPage({
  params,
}: PackageDetailsPageProps) {
  const { packageId } = await params
  const packagePath = `/packages/${encodeURIComponent(packageId)}`

  if (!/^[a-f0-9]{24}$/i.test(packageId)) notFound()

  const result = await getPublicPackageDetails(packageId)
  if (!result.ok) {
    if (result.notFound) notFound()
    return <PackageLoadError message={result.error} retryHref={packagePath} />
  }

  const cateringPackage = result.data
  const relatedPackages = await getPublicServicePackages(
    cateringPackage.categorySlug
  )

  return (
    <>
      <PackageDetailsHero cateringPackage={cateringPackage} />
      <Container className="py-8 sm:py-10">
        <PackageImageGallery
          name={cateringPackage.name}
          image={cateringPackage.image}
          imageAlt={cateringPackage.imageAlt}
          gallery={cateringPackage.gallery}
        />
      </Container>
      <PackageInformation cateringPackage={cateringPackage} />
      <PackagePricing cateringPackage={cateringPackage} />
      <PackageBookingSection cateringPackage={cateringPackage} />
      <PackageMenuList cateringPackage={cateringPackage} />
      <RelatedPackages
        cateringPackage={cateringPackage}
        result={relatedPackages}
      />
    </>
  )
}
