import { ArrowRight } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { routes } from "@/constants/navigation"
import type { CateringServiceContent } from "@/types/catering-services"

export interface ServiceCTAProps {
  content: CateringServiceContent
}

export function ServiceCTA({ content }: ServiceCTAProps) {
  return (
    <section className="relative overflow-hidden bg-brand-green py-12 sm:py-16 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-10 size-72 rounded-full border border-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 bottom-[-11rem] size-80 rounded-full border border-brand-terracotta/30"
      />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-brand-terracotta uppercase">
            CaterPro Catering Services
          </p>
          <h2 className="mt-3 font-display text-[2rem] leading-tight font-bold text-white text-balance sm:text-4xl">
            {content.ctaTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            {content.ctaDescription}
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ActionLink
              href="#available-packages"
              variant="terracotta"
              size="lg"
            >
              Explore Packages
              <ArrowRight aria-hidden="true" className="size-4" />
            </ActionLink>
            <ActionLink
              href={routes.contact}
              variant="outline"
              size="lg"
              className="border-white/45 text-white hover:bg-white/10 hover:text-white focus-visible:outline-white"
            >
              Contact Us
            </ActionLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
