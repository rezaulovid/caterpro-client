import { ChevronDown } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { CateringServiceContent } from "@/types/catering-services"

export interface ServiceFAQProps {
  content: CateringServiceContent
}

export function ServiceFAQ({ content }: ServiceFAQProps) {
  return (
    <section className="border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20">
      <Container>
        <SectionHeading
          title={`Frequently asked ${content.title.toLowerCase()} questions`}
          description="Helpful details about packages, event requests, and the booking process."
        />
        <div className="mx-auto mt-8 max-w-3xl space-y-3 sm:mt-10">
          {content.faqs.map(({ question, answer }) => (
            <details
              key={question}
              className="group rounded-2xl border border-brand-border/80 bg-brand-cream/35 px-5 py-4 transition-colors open:bg-white sm:px-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-sm font-semibold text-brand-ink outline-none marker:hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-brand-green transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>
              <p className="mt-3 max-w-2xl pr-2 text-sm leading-relaxed text-brand-muted">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
