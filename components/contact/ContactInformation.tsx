import {
  Clock3,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { contactDetails } from "@/constants/navigation"
import type { ContactDetail } from "@/types/navigation"

const contactIcons: Record<ContactDetail["id"], LucideIcon> = {
  email: Mail,
  phone: Phone,
  address: MapPin,
  hours: Clock3,
}

const contactDescriptions: Record<ContactDetail["id"], string> = {
  email: "A verified support email has not been provided.",
  phone: "A verified support phone number has not been provided.",
  address: "A verified office address has not been provided.",
  hours: "Business hours have not been provided.",
}

export function ContactInformation() {
  return (
    <section
      aria-labelledby="contact-information-heading"
      className="py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="contact-information-heading"
            title="Contact information"
            description="Our business contact details will appear here once they are verified and configured."
          />
        </div>

        <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {contactDetails.map((detail) => {
            const Icon = contactIcons[detail.id]

            return (
              <li
                key={detail.id}
                className="reveal-on-scroll rounded-2xl border border-brand-border/80 bg-white p-5 shadow-[0_16px_34px_-28px_rgba(23,63,53,0.5)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-[0_24px_42px_-28px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-cream text-brand-green ring-1 ring-brand-border/70">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-brand-ink">
                  {detail.label}
                </h3>
                {detail.href && !detail.isPlaceholder ? (
                  <a
                    href={detail.href}
                    className="mt-2 inline-flex text-sm font-medium text-brand-green underline decoration-brand-green/30 underline-offset-4 transition-colors hover:text-brand-terracotta-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                  >
                    {detail.value}
                  </a>
                ) : (
                  <p className="mt-2 text-sm font-medium text-brand-green">
                    {detail.value}
                  </p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                  {detail.isPlaceholder
                    ? "Configurable placeholder"
                    : contactDescriptions[detail.id]}
                </p>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
