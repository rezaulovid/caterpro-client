import { ArrowRight, MessageCircle } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { routes } from "@/constants/navigation"

const packagesHref = `${routes.home}#featured-packages-heading`
const contactHref = `${routes.home}#contact-information`

export function AboutCTA() {
  return (
    <section aria-labelledby="about-cta-heading" className="pb-12 sm:pb-16">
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
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-white/10 text-brand-terracotta-light ring-1 ring-white/15">
              <MessageCircle aria-hidden="true" className="size-5" />
            </span>
            <h2
              id="about-cta-heading"
              className="mt-5 font-display text-[1.8rem] leading-tight font-bold tracking-[-0.01em] text-white text-balance sm:text-[2.35rem]"
            >
              Let&apos;s Make Your Next Event Memorable
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-brand-cream/85">
              Explore catering options or get in touch with the information
              available on our site.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ActionLink
                href={packagesHref}
                variant="terracotta"
                size="lg"
                className="w-full sm:w-auto"
              >
                Explore Packages
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                />
              </ActionLink>
              <ActionLink
                href={contactHref}
                variant="outline"
                size="lg"
                className="w-full border-white/45 text-white hover:border-white hover:bg-white/10 hover:text-white focus-visible:outline-white sm:w-auto"
              >
                Contact Us
              </ActionLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
