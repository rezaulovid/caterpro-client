import {
  ArrowRight,
  CalendarCheck,
  CircleCheck,
  ClipboardList,
  PartyPopper,
  Search,
  type LucideIcon,
} from "lucide-react"

import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { bookingSteps, homeContent } from "@/constants/home"
import type { WorkflowStepIcon } from "@/types/home"

const workflowIcons: Record<WorkflowStepIcon, LucideIcon> = {
  search: Search,
  clipboard: ClipboardList,
  calendar: CalendarCheck,
  celebration: PartyPopper,
}

const content = homeContent.howItWorks

/**
 * Four-step booking workflow: explore → submit details → manager confirms →
 * enjoy the event and pay in full afterwards. Fixed package pricing only.
 */
export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative overflow-x-clip py-10 sm:py-12 lg:py-16"
    >
      <BotanicalSprig className="absolute -left-7 bottom-2 hidden w-28 rotate-6 text-brand-green/15 lg:block" />

      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading id="how-it-works-heading" title={content.title} />
        </div>

        <ol
          role="list"
          className="reveal-on-scroll mt-9 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4 lg:gap-6"
        >
          {bookingSteps.map((step, index) => {
            const Icon = workflowIcons[step.icon]

            return (
              <li key={step.number} className="relative flex">
                <div className="group flex w-full flex-col rounded-2xl border border-brand-border/80 bg-white/85 p-6 shadow-[0_16px_34px_-28px_rgba(23,63,53,0.5)] transition-[border-color,box-shadow,background-color] duration-300 ease-out hover:border-brand-green/20 hover:bg-white hover:shadow-[0_24px_42px_-28px_rgba(23,63,53,0.5)] motion-reduce:transition-none">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-brand-green font-display text-lg leading-none font-bold text-brand-cream shadow-[0_10px_18px_-10px_rgba(23,63,53,0.8)]">
                      {step.number}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-full bg-brand-cream text-brand-terracotta-dark ring-1 ring-brand-terracotta/15 transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100"
                    >
                      <Icon strokeWidth={1.7} className="size-5" />
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl leading-snug font-semibold text-brand-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    {step.description}
                  </p>
                </div>

                {index < bookingSteps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-11 -right-3 z-10 hidden size-6 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-brand-border bg-brand-cream text-brand-terracotta-dark shadow-[0_6px_14px_-8px_rgba(23,63,53,0.4)] lg:flex"
                  >
                    <ArrowRight className="size-3.5" strokeWidth={2.25} />
                  </span>
                )}
              </li>
            )
          })}
        </ol>

        <ul
          role="list"
          className="reveal-on-scroll mt-8 flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-2.5"
        >
          {content.pricingNotes.map((note) => (
            <li
              key={note}
              className="flex items-center gap-1.5 text-[13px] font-medium text-brand-ink/75"
            >
              <CircleCheck
                aria-hidden="true"
                className="size-4 shrink-0 text-brand-green"
              />
              {note}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
