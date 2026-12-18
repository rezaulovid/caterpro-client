import Image from "next/image"
import { ArrowRight, ChefHat } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { homeContent } from "@/constants/home"

const content = homeContent.partnerCta

/**
 * Partner recruitment banner. The CTA points to the public contact route — no
 * self-service manager registration is offered here; partner applications are
 * reviewed by the CaterPro team before manager access is granted.
 */
export function PartnerCTA() {
  return (
    <section aria-labelledby="partner-cta-heading" className="pt-2 pb-12 sm:pb-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-green text-brand-cream shadow-[0_34px_60px_-36px_rgba(23,63,53,0.85)]">
          {/* Decorative rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 -z-10 size-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 size-72 rounded-full border border-white/10"
          />

          <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)]">
            <div className="relative z-10 flex flex-col items-start px-6 pt-9 pb-8 sm:px-10 sm:pt-11 sm:pb-10 lg:py-12 lg:pr-8 lg:pl-12 xl:pl-14">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="hidden size-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-brand-terracotta-light ring-1 ring-white/15 sm:flex"
                >
                  <ChefHat className="size-7" strokeWidth={1.5} />
                </span>
                <h2
                  id="partner-cta-heading"
                  className="font-display text-[1.7rem] leading-[1.15] font-bold tracking-[-0.01em] text-white text-balance sm:text-[2.05rem] xl:text-[2.3rem]"
                >
                  {content.title}
                </h2>
              </div>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-brand-cream/85">
                {content.description}
              </p>

              <ActionLink
                href={content.cta.href}
                variant="terracotta"
                size="lg"
                className="mt-7 h-auto max-w-full gap-1.5 px-4 py-3 text-center text-[13px] leading-snug whitespace-normal sm:h-12 sm:gap-2 sm:px-7 sm:text-[15px] sm:whitespace-nowrap"
              >
                {content.cta.label}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                />
              </ActionLink>

              <p className="mt-4 max-w-xl text-xs leading-relaxed text-brand-cream/70">
                {content.note}
              </p>
            </div>

            <div className="relative h-52 sm:h-64 lg:h-auto lg:min-h-[320px]">
              <Image
                src={content.image.src}
                alt={content.image.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 420px"
                className="object-cover object-[center_28%]"
              />
              {/* Blend the photograph into the green banner on desktop */}
              <div
                aria-hidden="true"
                className="absolute inset-0 hidden bg-gradient-to-r from-brand-green via-brand-green/35 to-transparent lg:block"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-brand-green to-transparent lg:hidden"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
