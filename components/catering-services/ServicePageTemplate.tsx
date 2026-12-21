import type {
  CateringServiceContent,
  PublicServiceCategory,
  ServicePackagesResult,
} from "@/types/catering-services"

import { ServiceCTA } from "./ServiceCTA"
import { ServiceFAQ } from "./ServiceFAQ"
import { ServiceFeatures } from "./ServiceFeatures"
import { ServiceGallery } from "./ServiceGallery"
import { ServiceHero } from "./ServiceHero"
import { ServiceOverview } from "./ServiceOverview"
import { ServicePackages } from "./ServicePackages"
import { ServiceProcess } from "./ServiceProcess"

export interface ServicePageTemplateProps {
  content: CateringServiceContent
  category: PublicServiceCategory | null
  packages: ServicePackagesResult
}

export function ServicePageTemplate({
  content,
  category,
  packages,
}: ServicePageTemplateProps) {
  const title = category?.name ?? content.title
  const description = category?.description ?? content.shortDescription
  const heroImage = category?.image ?? content.heroImage.src

  return (
    <>
      <ServiceHero
        title={title}
        description={description}
        image={heroImage}
        imageAlt={
          category?.image ? `${title} catering service` : content.heroImage.alt
        }
      />
      <ServiceOverview content={content} />
      <ServiceFeatures content={content} />
      <ServicePackages content={content} result={packages} />
      <ServiceGallery content={content} />
      <ServiceProcess />
      <ServiceFAQ content={content} />
      <ServiceCTA content={content} />
    </>
  )
}
