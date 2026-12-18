import { Suspense } from "react"

import { FeaturedPackages } from "@/components/home/FeaturedPackages"
import { HeroSection } from "@/components/home/HeroSection"
import {
  FeaturedPackagesSkeleton,
  TestimonialsSkeleton,
} from "@/components/home/HomeSkeleton"
import { HowItWorks } from "@/components/home/HowItWorks"
import { PartnerCTA } from "@/components/home/PartnerCTA"
import { PopularCategories } from "@/components/home/PopularCategories"
import { Testimonials } from "@/components/home/Testimonials"
import { WhyChooseUs } from "@/components/home/WhyChooseUs"

/**
 * CaterPro homepage. Navbar, `<main>` and Footer are supplied by the public
 * layout, so this page only composes the seven homepage sections in order.
 * Data-driven sections stream behind their skeletons while the backend loads.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />

      <Suspense fallback={<FeaturedPackagesSkeleton />}>
        <FeaturedPackages />
      </Suspense>

      <PopularCategories />
      <HowItWorks />
      <WhyChooseUs />

      <Suspense fallback={<TestimonialsSkeleton />}>
        <Testimonials />
      </Suspense>

      <PartnerCTA />
    </>
  )
}
