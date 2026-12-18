/** Icon keys supported by the occasion category cards. */
export type CategoryIconName =
  | "wedding"
  | "corporate"
  | "birthday"
  | "outdoor"
  | "family"

/**
 * An occasion-based catering category.
 *
 * `id` is the route-level identifier (the same value as `slug`). It is never a
 * database id — category filters use the slug accepted by `getPackagesHref`.
 */
export interface CateringCategory {
  id: string
  name: string
  slug: string
  description: string
  icon: CategoryIconName
  image?: string | null
}

/** Public profile of the catering manager responsible for a package. */
export interface PackageManager {
  id: string
  name: string
  email?: string
  phone?: string
  avatar?: string | null
}

/** A catering package normalised from the backend response. */
export interface CateringPackage {
  id: string
  name: string
  description: string
  /** Display label of the package category, e.g. "Wedding". */
  category: string
  /** URL-safe category key, e.g. "wedding". */
  categorySlug: string
  image: string
  imageAlt: string
  /** Fixed price per person in BDT. */
  pricePerPerson: number
  minimumGuests: number
  featured: boolean
  manager: PackageManager | null
}

/** Moderation state of a customer review. Only approved reviews are displayed. */
export type ReviewApprovalStatus =
  | "approved"
  | "published"
  | "pending"
  | "rejected"

/** A customer review normalised from the backend response. */
export interface Testimonial {
  id: string
  customerName: string
  profileImage: string | null
  eventType: string
  /** Whole-star rating between 1 and 5. */
  rating: number
  review: string
  approvalStatus: ReviewApprovalStatus
  createdAt: string | null
}

/**
 * Where a service result came from:
 * - `api`: live backend response
 * - `preview`: temporary, clearly-labelled preview content (no backend configured)
 * - `none`: no backend configured and no preview content exists for this resource
 */
export type DataSource = "api" | "preview" | "none"

/** Discriminated result returned by every homepage data service. */
export type ServiceResult<T> =
  | { ok: true; data: T; source: DataSource }
  | { ok: false; error: string }

/** Icon keys supported by the "How it works" workflow steps. */
export type WorkflowStepIcon = "search" | "clipboard" | "calendar" | "celebration"

/** One step of the booking workflow. */
export interface WorkflowStep {
  number: number
  title: string
  description: string
  icon: WorkflowStepIcon
}

/** A benefit shown in the "Why choose CaterPro" list. */
export interface WhyChooseFeature {
  id: string
  title: string
  description: string
}
