import { Compass, Eye } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const statements = [
  {
    label: "Our mission",
    title:
      "Making catering and event management easier through a reliable, accessible, and customer-focused platform.",
    icon: Compass,
    tone: "bg-brand-green text-brand-cream",
  },
  {
    label: "Our vision",
    title:
      "Creating a seamless catering experience where customers can discover quality services and catering managers can grow their businesses.",
    icon: Eye,
    tone: "bg-white text-brand-green",
  },
]

export function MissionVision() {
  return (
    <section
      aria-labelledby="mission-vision-heading"
      className="relative overflow-hidden py-12 sm:py-16 lg:py-20"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="mission-vision-heading"
            title="What guides us"
            description="A clear purpose for every part of the CaterPro experience."
          />
        </div>

        <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-6">
          {statements.map(({ label, title, icon: Icon, tone }) => (
            <article
              key={label}
              className={`reveal-on-scroll rounded-[1.75rem] border border-brand-border/70 p-6 shadow-[0_20px_44px_-34px_rgba(23,63,53,0.5)] sm:p-8 lg:p-10 ${tone}`}
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-terracotta/15 text-brand-terracotta-dark">
                <Icon aria-hidden="true" className="size-6" strokeWidth={1.7} />
              </span>
              <p className="mt-6 text-xs font-bold tracking-[0.18em] text-brand-terracotta-dark uppercase">
                {label}
              </p>
              <h3 className="mt-3 max-w-xl font-display text-[1.45rem] leading-snug font-semibold text-balance sm:text-[1.7rem]">
                {title}
              </h3>
            </article>
          ))}
        </div>
      </Container>
    </section>
  )
}
