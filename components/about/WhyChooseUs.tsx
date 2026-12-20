import {
  CalendarCheck,
  CreditCard,
  Search,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const features: {
  title: string
  description: string
  icon: LucideIcon
}[] = [
  {
    title: "Easy Package Discovery",
    description:
      "Explore catering options in one place and review package details before making a choice.",
    icon: Search,
  },
  {
    title: "Transparent Booking Process",
    description:
      "Share your event details, then follow the booking as the catering manager reviews your request.",
    icon: CalendarCheck,
  },
  {
    title: "Trusted Catering Managers",
    description:
      "Review manager-provided service and package information to make a more informed decision.",
    icon: UsersRound,
  },
  {
    title: "Convenient Booking Management",
    description:
      "Keep booking details and status updates accessible through your CaterPro account.",
    icon: CalendarCheck,
  },
  {
    title: "Secure Online Payments",
    description:
      "Complete payment through the platform's online payment flow when it is due for your booking.",
    icon: CreditCard,
  },
  {
    title: "AI-Powered Assistance",
    description:
      "Get conversational help as you explore catering options and plan an event.",
    icon: Sparkles,
  },
]

export function WhyChooseUs() {
  return (
    <section
      aria-labelledby="why-caterpro-heading"
      className="border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="why-caterpro-heading"
            title="Why choose CaterPro?"
            description="Useful tools for the people planning an event and the professionals bringing it to life."
          />
        </div>

        <ul className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <li
              key={title}
              className="group reveal-on-scroll rounded-2xl border border-brand-border/80 bg-brand-cream/45 p-5 transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:bg-white hover:shadow-[0_24px_42px_-30px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-white text-brand-terracotta-dark ring-1 ring-brand-terracotta/15 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-brand-ink">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
