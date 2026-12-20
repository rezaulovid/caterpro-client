import type { Metadata } from "next"

import {
  AboutCTA,
  AboutHero,
  MissionVision,
  OurStory,
  OurValues,
  PlatformBenefits,
  WhyChooseUs,
} from "@/components/about"

export const metadata: Metadata = {
  title: "About CaterPro | Exceptional Catering Experiences",
  description:
    "Learn how CaterPro connects customers with catering services and helps catering managers present packages and manage event bookings.",
}

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <OurStory />
      <MissionVision />
      <WhyChooseUs />
      <OurValues />
      <PlatformBenefits />
      <AboutCTA />
    </>
  )
}
