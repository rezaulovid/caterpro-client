import {
  CalendarCheck,
  ClipboardList,
  Search,
  Send,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const steps: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: "Choose a catering service",
    description:
      "Start with the service page that best fits your event and browse its available packages.",
    icon: Search,
  },
  {
    title: "Select a package",
    description:
      "Review the menu items, per-person price, and minimum guest count.",
    icon: UtensilsCrossed,
  },
  {
    title: "Share event requirements",
    description:
      "Provide the event date, location, guest count, and any special instructions.",
    icon: ClipboardList,
  },
  {
    title: "Submit your booking request",
    description:
      "Send the request for the catering manager to review. A request is not a confirmed booking.",
    icon: Send,
  },
  {
    title: "Confirm the booking",
    description:
      "The manager reviews availability and confirms the booking. Payment becomes available after the event is completed.",
    icon: CalendarCheck,
  },
]

export function ServiceProcess() {
  return (
    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <Container>
        <SectionHeading
          title="How it works"
          description="A clear path from choosing a menu to confirming your event."
        />
        <ol className="mt-8 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-5">
          {steps.map(({ title, description, icon: Icon }, index) => (
            <li
              key={title}
              className="relative rounded-2xl border border-brand-border bg-brand-cream/45 p-5"
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-white text-brand-green shadow-sm">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="mt-4 block text-[10px] font-bold tracking-[0.15em] text-brand-terracotta-dark uppercase">
                Step {index + 1}
              </span>
              <h3 className="mt-1.5 font-display text-lg leading-snug font-semibold text-brand-green">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
