import type { Metadata } from "next"

import {
  ContactCTA,
  ContactForm,
  ContactHero,
  ContactInformation,
  ContactMethods,
  FAQSection,
} from "@/components/contact"

export const metadata: Metadata = {
  title: "Contact CaterPro | Get Help With Catering and Bookings",
  description:
    "Contact CaterPro with questions about catering packages, bookings, or managing an event. Send an inquiry through our contact form.",
}

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactInformation />
      <ContactMethods />
      <ContactForm />
      <FAQSection />
      <ContactCTA />
    </>
  )
}
