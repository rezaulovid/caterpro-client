import {
  BadgeCheck,
  HeartHandshake,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const values = [
  {
    title: "Quality",
    description:
      "Make it easier to find and understand catering services for your occasion.",
    icon: Sparkles,
  },
  {
    title: "Trust",
    description:
      "Keep important package and booking details clear throughout the process.",
    icon: ShieldCheck,
  },
  {
    title: "Customer Satisfaction",
    description:
      "Design the experience around the needs of customers and catering managers.",
    icon: HeartHandshake,
  },
  {
    title: "Innovation",
    description:
      "Use thoughtful tools to make discovering and coordinating catering simpler.",
    icon: Lightbulb,
  },
  {
    title: "Transparency",
    description:
      "Present useful information so people can make informed event decisions.",
    icon: BadgeCheck,
  },
  {
    title: "Reliability",
    description:
      "Support a consistent path from exploring packages to managing a booking.",
    icon: Workflow,
  },
]

export function OurValues() {
  return (
    <section
      aria-labelledby="our-values-heading"
      className="py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="our-values-heading"
            title="Our core values"
            description="The principles behind a more considered catering experience."
          />
        </div>

        <ul className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
          {values.map(({ title, description, icon: Icon }) => (
            <li
              key={title}
              className="reveal-on-scroll flex gap-4 rounded-2xl border border-brand-border/75 bg-white/75 p-4 transition-[border-color,box-shadow] duration-300 hover:border-brand-green/25 hover:shadow-[0_18px_34px_-28px_rgba(23,63,53,0.5)] sm:p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-cream text-brand-green ring-1 ring-brand-border/70">
                <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold text-brand-green">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-brand-muted">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
