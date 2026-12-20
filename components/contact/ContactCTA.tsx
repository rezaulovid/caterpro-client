import { ArrowRight } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { routes } from "@/constants/navigation"

const packagesHref = `${routes.home}#featured-packages-heading`

export function ContactCTA() {
  return (
    <section aria-labelledby="contact-cta-heading" className="py-12 sm:py-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-green px-6 py-9 text-brand-cream shadow-[0_34px_60px_-36px_rgba(23,63,53,0.85)] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-10 -z-10 size-64 rounded-full border border-white/10 sm:right-10 sm:size-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-36 left-1/3 -z-10 size-72 rounded-full border border-white/10"
          />

          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold tracking-[0.18em] text-brand-terracotta-light uppercase">
              Your next occasion starts here
            </p>
            <h2
              id="contact-cta-heading"
              className="mt-3 font-display text-[1.8rem] leading-tight font-bold tracking-[-0.01em] text-white text-balance sm:text-[2.35rem]"
            >
              Planning Something Special?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-brand-cream/85">
              Discover catering packages and find the right service for your
              next event.
            </p>
            <ActionLink
              href={packagesHref}
              variant="terracotta"
              size="lg"
              className="mt-7 w-full sm:w-auto"
            >
              Explore Packages
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
              />
            </ActionLink>
          </div>
        </div>
      </Container>
    </section>
  )
}
