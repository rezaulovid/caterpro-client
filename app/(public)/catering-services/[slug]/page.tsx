import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCateringServiceByRouteSlug } from "@/constants/catering-services"
import { ServicePageTemplate } from "@/components/catering-services/ServicePageTemplate"
import {
  getPublicServiceCategory,
  getPublicServicePackages,
} from "@/services/catering-services.service"

export const dynamic = "force-dynamic"

interface CateringServicePageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: CateringServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const service = getCateringServiceByRouteSlug(slug)
  if (!service) return { title: "Catering Service Not Found" }

  return {
    title: `${service.title} | CaterPro`,
    description: service.shortDescription,
  }
}

export default async function CateringServicePage({
  params,
}: CateringServicePageProps) {
  const { slug } = await params
  const content = getCateringServiceByRouteSlug(slug)
  if (!content) notFound()

  const [category, packages] = await Promise.all([
    getPublicServiceCategory(content.categorySlug),
    getPublicServicePackages(content.categorySlug),
  ])

  return (
    <ServicePageTemplate
      content={content}
      category={category}
      packages={packages}
    />
  )
}
