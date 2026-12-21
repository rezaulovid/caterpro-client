export type ServiceFeatureIcon =
  | "calendar"
  | "chef"
  | "sparkles"
  | "utensils"
  | "building"
  | "cake"
  | "outdoor"
  | "users"
  | "heart"
  | "flame"

export interface ServiceFeature {
  title: string
  description: string
  icon: ServiceFeatureIcon
}

export interface ServiceFAQItem {
  question: string
  answer: string
}

export interface ServiceImageItem {
  src: string
  alt: string
}

export interface CateringServiceContent {
  routeSlug: string
  categorySlug: string
  title: string
  shortDescription: string
  overviewTitle: string
  overview: string[]
  includesTitle: string
  includedServices: string[]
  benefitsTitle: string
  benefits: string[]
  heroImage: ServiceImageItem
  overviewImages: ServiceImageItem[]
  features: ServiceFeature[]
  gallery: ServiceImageItem[]
  faqs: ServiceFAQItem[]
  ctaTitle: string
  ctaDescription: string
}

export interface ServiceMenuItem {
  id: string
  name: string
  description: string
  foodCategory: string
  image: string | null
}

export interface CateringServicePackage {
  id: string
  name: string
  description: string
  categorySlug: string
  image: string
  imageAlt: string
  pricePerPerson: number
  minimumGuests: number
  menuItems: ServiceMenuItem[]
  additionalInfo: string
}

export interface PublicServiceCategory {
  id: string
  name: string
  slug: string
  description: string
  image: string | null
  icon: string | null
  isActive: boolean
}

export type ServicePackagesResult =
  | { ok: true; data: CateringServicePackage[] }
  | { ok: false; error: string }
