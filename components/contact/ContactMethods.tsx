import Link from "next/link"
import {
  CalendarCheck,
  ChefHat,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { routes } from "@/constants/navigation"

const methods = [
  {
    title: "Planning a new event?",
    description:
      "Start with the available packages, then include your event date and requirements in a booking request.",
    label: "Explore featured packages",
    href: `${routes.home}#featured-packages-heading`,
    icon: CalendarCheck,
  },
  {
    title: "Asking about a booking?",
    description:
      "Include your booking number and the email address used for the request so your question has useful context.",
    label: "Go to the contact form",
    href: `${routes.contact}#contact-form`,
    icon: ClipboardList,
  },
  {
    title: "Catering partnership enquiry?",
    description:
      "Tell us about your catering services and the best way to identify your business in the message.",
    label: "Tell us about your business",
    href: `${routes.contact}#contact-form`,
    icon: ChefHat,
  },
]

export function ContactMethods() {
  return (
    <section
      aria-labelledby="contact-methods-heading"
      className="border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="contact-methods-heading"
            title="A little context goes a long way"
            description="Choose a starting point and include the details that will help us understand your question."
          />
        </div>

        <ul className="mt-8 grid gap-4 sm:mt-10 lg:grid-cols-3">
          {methods.map(({ title, description, label, href, icon: Icon }) => (
            <li
              key={title}
              className="reveal-on-scroll flex flex-col rounded-2xl border border-brand-border/80 bg-brand-cream/45 p-5 transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:bg-white hover:shadow-[0_24px_42px_-30px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-brand-terracotta-dark ring-1 ring-brand-terracotta/15">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-brand-ink">
                {title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">
                {description}
              </p>
              <Link
                href={href}
                className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-brand-green transition-colors hover:text-brand-terracotta-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
              >
                {label}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
