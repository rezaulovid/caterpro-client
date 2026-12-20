import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { routes } from "@/constants/navigation"

const packagesHref = `${routes.home}#featured-packages-heading`

export function AboutHero() {
  return (
    <section
      aria-labelledby="about-heading"
      className="relative isolate overflow-hidden bg-brand-cream"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-20 -z-10 size-80 rounded-full bg-[#EFE6D4]/80 blur-2xl sm:size-[26rem]"
      />

      <Container className="grid items-center gap-9 pt-8 pb-12 sm:pt-10 sm:pb-14 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-12 lg:py-16 xl:gap-16 xl:py-20">
        <div className="reveal-on-scroll">
          <nav aria-label="Breadcrumb" className="mb-7">
            <ol className="flex items-center gap-2 text-sm text-brand-muted">
              <li>
                <Link
                  href={routes.home}
                  className="rounded-sm transition-colors hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-4" />
              </li>
              <li aria-current="page" className="font-medium text-brand-green">
                About Us
              </li>
            </ol>
          </nav>

          <p className="inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white/75 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-brand-green uppercase shadow-[0_8px_20px_-16px_rgba(23,63,53,0.6)]">
            <Sparkles
              aria-hidden="true"
              className="size-3.5 text-brand-terracotta"
            />
            A simpler way to plan
          </p>

          <h1
            id="about-heading"
            className="mt-5 max-w-2xl font-display text-[2.25rem] leading-[1.08] font-bold tracking-[-0.025em] text-brand-green text-balance sm:text-[2.8rem] lg:text-[3.1rem] xl:text-[3.45rem]"
          >
            Bringing People Together Through Exceptional Catering
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-[1.8] text-brand-ink/80 sm:text-base">
            CaterPro connects people planning a special occasion with catering
            services, while giving catering managers practical tools to present
            packages and manage bookings.
          </p>

          <ActionLink
            href={packagesHref}
            size="lg"
            className="mt-7 w-full sm:w-auto"
          >
            Explore Our Packages
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
            />
          </ActionLink>
        </div>

        <div className="reveal-on-scroll relative mx-auto h-[280px] w-full max-w-xl sm:h-[390px] lg:h-[480px] lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-[2.25rem] rounded-bl-[5rem] bg-brand-green/10 sm:-inset-4"
          />
          <div className="relative h-full overflow-hidden rounded-[2rem] rounded-bl-[4.5rem] bg-brand-green/10 shadow-[0_34px_60px_-34px_rgba(23,63,53,0.65)] sm:rounded-[2.5rem] sm:rounded-bl-[6rem]">
            <Image
              src="/images/home/hero-catering.jpg"
              alt="An elegant banquet table prepared for a catered celebration"
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 52vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-brand-green/25 via-transparent to-transparent"
            />
          </div>
          <div className="absolute right-3 bottom-4 rounded-2xl border border-white/70 bg-white/95 px-4 py-3 shadow-[0_16px_34px_-22px_rgba(23,63,53,0.6)] sm:right-6 sm:bottom-7 sm:px-5 sm:py-4">
            <p className="font-display text-lg font-semibold text-brand-green sm:text-xl">
              Thoughtful planning
            </p>
            <p className="mt-0.5 text-xs text-brand-muted sm:text-sm">
              From discovery to booking
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}
