import { routes } from "@/constants/navigation"
import type {
  CateringCategory,
  CateringPackage,
  WhyChooseFeature,
  WorkflowStep,
} from "@/types/home"

/**
 * Central copy, navigation targets and static taxonomy for the homepage.
 * Components consume these structures instead of hardcoding text or links.
 */

export const homeContent = {
  hero: {
    badge: "Premium catering, thoughtfully arranged",
    titleLines: ["Exceptional Catering.", "Unforgettable Moments."],
    description:
      "Discover exceptional catering experiences for weddings, corporate events, birthdays and every special celebration. Find the perfect menu and trusted catering professionals with CaterPro.",
    primaryCta: {
      label: "Explore Catering Services",
      href: routes.packages,
    },
    // TODO: point at the dedicated partner-application route once it exists.
    secondaryCta: {
      label: "Become a Catering Partner",
      href: routes.contact,
    },
    trustPoints: [
      "Verified catering partners",
      "Fixed price per person",
      "Pay after service delivery",
    ],
    image: {
      src: "/images/home/hero-catering.jpg",
      alt: "Elegant banquet table set with floral centrepieces, glassware and plated table settings for a catered celebration",
    },
  },

  featuredPackages: {
    title: "Discover Our Signature Packages",
    description: "Explore carefully crafted catering experiences for every occasion.",
    viewDetailsLabel: "View Details",
    exploreAllLabel: "Explore All Packages",
    exploreAllHref: routes.packages,
    previewNotice:
      "Preview catalogue: these sample packages are placeholders shown until the live package service is connected.",
    emptyTitle: "No featured packages right now",
    emptyDescription:
      "Our featured collection is being refreshed. Explore the full catalogue to see every package currently offered.",
    errorTitle: "We couldn't load the packages",
    errorFallbackMessage:
      "Something went wrong while loading our signature packages. Please try again in a moment.",
    errorBrowseLabel: "Browse All Packages",
  },

  categories: {
    title: "Explore Catering by Occasion",
    description: "Find the perfect catering experience for your special event.",
    exploreLabel: "Explore",
  },

  howItWorks: {
    title: "Your Perfect Event, Made Simple",
    pricingNotes: [
      "Fixed package pricing",
      "No advance payment",
      "Pay in full after service delivery",
    ],
  },

  whyChooseUs: {
    title: "Why Choose CaterPro?",
    description: "Everything you need to make your next event memorable.",
    badge: {
      value: "Fixed pricing",
      label: "Per person, before you book",
    },
    image: {
      src: "/images/home/why-choose-us.jpg",
      alt: "Fine-dining plate of seared scallops with fresh herbs served at an intimate catered dinner",
    },
  },

  testimonials: {
    title: "Stories from Happy Customers",
    description: "Discover what customers say about their catering experiences.",
    emptyTitle: "No customer stories yet",
    emptyDescription:
      "Verified reviews from completed CaterPro bookings will appear here. Check back soon to read real experiences from our customers.",
    errorTitle: "Customer stories are unavailable right now",
    errorDescription:
      "We couldn't load customer reviews at the moment. Please try again shortly.",
    carousel: {
      regionLabel: "Customer testimonials",
      previousLabel: "Show previous testimonials",
      nextLabel: "Show next testimonials",
      goToLabel: "Show testimonial",
    },
  },

  partnerCta: {
    title: "Grow Your Catering Business with CaterPro",
    description:
      "Join a growing network of catering professionals and connect with customers looking for exceptional catering experiences.",
    cta: {
      label: "Become a Catering Partner",
      // TODO: switch to the partner-application route once the approval workflow is implemented.
      href: routes.contact,
    },
    note: "Partner applications are reviewed and approved by the CaterPro team — manager access is never self-assigned.",
    image: {
      src: "/images/home/partner-chef.jpg",
      alt: "Professional chef in a tall white toque smiling in a warmly lit restaurant kitchen",
    },
  },
} as const

/**
 * Occasion taxonomy used by the category cards and the `/packages?category=`
 * filter. `id` mirrors `slug` and is intentionally not a database id; the slugs
 * `wedding`, `corporate`, `birthday` and `outdoor` match the existing navbar
 * service links in `constants/navigation.ts`.
 */
export const cateringCategories: CateringCategory[] = [
  {
    id: "wedding",
    name: "Wedding Catering",
    slug: "wedding",
    description: "Celebrate your love story",
    icon: "wedding",
  },
  {
    id: "corporate",
    name: "Corporate Catering",
    slug: "corporate",
    description: "Professional gatherings",
    icon: "corporate",
  },
  {
    id: "birthday",
    name: "Birthday Celebrations",
    slug: "birthday",
    description: "Make it memorable",
    icon: "birthday",
  },
  {
    id: "outdoor",
    name: "Outdoor Events",
    slug: "outdoor",
    description: "Gather in nature",
    icon: "outdoor",
  },
  {
    id: "family",
    name: "Family Gatherings",
    slug: "family",
    description: "Together is better",
    icon: "family",
  },
]

/**
 * CaterPro's actual booking workflow: request → manager approval → service
 * completion → full payment. Fixed package pricing, no advance or partial payment.
 */
export const bookingSteps: WorkflowStep[] = [
  {
    number: 1,
    title: "Explore Packages",
    description: "Discover catering packages that match your event.",
    icon: "search",
  },
  {
    number: 2,
    title: "Submit Event Details",
    description: "Choose your package and provide your event requirements.",
    icon: "clipboard",
  },
  {
    number: 3,
    title: "Confirm Your Booking",
    description: "Your catering manager reviews and confirms your booking request.",
    icon: "calendar",
  },
  {
    number: 4,
    title: "Enjoy Your Event",
    description:
      "Experience professional catering and complete payment after successful service delivery.",
    icon: "celebration",
  },
]

export const whyChooseFeatures: WhyChooseFeature[] = [
  {
    id: "verified-partners",
    title: "Verified Catering Partners",
    description: "Connect with authorized catering professionals.",
  },
  {
    id: "flexible-packages",
    title: "Flexible Catering Packages",
    description:
      "Explore packages designed for different events and guest requirements.",
  },
  {
    id: "transparent-pricing",
    title: "Transparent Pricing",
    description: "Know the fixed price per person before booking.",
  },
  {
    id: "booking-management",
    title: "Easy Booking Management",
    description:
      "Manage booking requests and event progress from one platform.",
  },
  {
    id: "secure-payments",
    title: "Secure Online Payments",
    description:
      "Pay securely after your catering service is successfully completed.",
  },
]

/**
 * ============================================================================
 * TEMPORARY PREVIEW CONTENT — NOT DATABASE RECORDS
 * ============================================================================
 * These sample packages are only returned by `getFeaturedPackages()` while the
 * backend is not configured (`API_BASE_URL` / `API_FEATURED_PACKAGES_PATH`
 * unset). The homepage labels them as a preview catalogue so they are never
 * presented as real listings. Delete this block once the packages API is live.
 */
export const previewPackages: CateringPackage[] = [
  {
    id: "preview-wedding-feast",
    name: "Wedding Feast",
    description:
      "An elegant multi-course menu with seasonal dishes, crafted for your big day.",
    category: "Wedding",
    categorySlug: "wedding",
    image: "/images/home/package-wedding.jpg",
    imageAlt:
      "Long wedding banquet table with floral centrepieces, glassware and place settings",
    pricePerPerson: 1250,
    minimumGuests: 100,
    featured: true,
    manager: null,
  },
  {
    id: "preview-corporate-deluxe",
    name: "Corporate Deluxe",
    description:
      "A polished buffet spread designed for meetings, launches and company events.",
    category: "Corporate",
    categorySlug: "corporate",
    image: "/images/home/package-corporate.jpg",
    imageAlt:
      "Buffet counter with chafing dishes of salads and warm dishes for a corporate gathering",
    pricePerPerson: 850,
    minimumGuests: 50,
    featured: true,
    manager: null,
  },
  {
    id: "preview-birthday-bash",
    name: "Birthday Bash",
    description:
      "Colourful sharing platters, celebration cakes and party favourites for every age.",
    category: "Birthday",
    categorySlug: "birthday",
    image: "/images/home/package-birthday.jpg",
    imageAlt:
      "Birthday table with decorated cakes, cupcakes, candles and fresh flowers",
    pricePerPerson: 650,
    minimumGuests: 30,
    featured: true,
    manager: null,
  },
  {
    id: "preview-outdoor-delight",
    name: "Outdoor Delight",
    description:
      "Relaxed open-air dining with grilled platters, seasonal sides and refreshing drinks.",
    category: "Outdoor",
    categorySlug: "outdoor",
    image: "/images/home/package-outdoor.jpg",
    imageAlt:
      "Wooden outdoor dining table filled with sharing platters, salads and drinks under warm lights",
    pricePerPerson: 950,
    minimumGuests: 60,
    featured: true,
    manager: null,
  },
]
