import { CalendarDays, ChefHat, HeartHandshake } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const benefits = [
  {
    title: "Plan with more clarity",
    description:
      "Browse package information and understand the next step before you send a booking request.",
    icon: CalendarDays,
  },
  {
    title: "Keep event details together",
    description:
      "Use booking updates and account tools to keep the planning process easier to follow.",
    icon: HeartHandshake,
  },
  {
    title: "Manage your catering work",
    description:
      "Catering managers can present their services and organize booking activity in one workspace.",
    icon: ChefHat,
  },
]

export function PlatformBenefits() {
  return (
    <section
      aria-labelledby="platform-benefits-heading"
      className="bg-brand-cream py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="platform-benefits-heading"
            title="A more thoughtful way to plan"
            description="CaterPro focuses on practical benefits for customers and catering professionals, not vanity metrics."
          />
        </div>

        <ul className="mt-8 grid gap-4 sm:mt-10 lg:grid-cols-3">
          {benefits.map(({ title, description, icon: Icon }) => (
            <li
              key={title}
              className="reveal-on-scroll rounded-2xl border border-brand-border/75 bg-white p-5 shadow-[0_16px_34px_-28px_rgba(23,63,53,0.5)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-[0_24px_42px_-28px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-green text-brand-cream">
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
