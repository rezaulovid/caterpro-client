import Image from "next/image"
import { ArrowRight, CircleCheck, Sparkles } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { Container } from "@/components/shared/Container"
import { homeContent } from "@/constants/home"

const { hero } = homeContent

/**
 * Homepage hero: editorial copy and CTAs on the left, a large catering
 * photograph with an organic curved boundary on the right. Server component —
 * the entrance motion is pure CSS and respects `prefers-reduced-motion`.
 */
export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-brand-cream"
    >
      {/* Soft organic shapes + botanical line art */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-32 -left-28 size-[28rem] rounded-full bg-[#EFE6D4]/80" />
        <div className="absolute top-1/3 left-[34%] hidden size-64 rounded-full bg-[#F1E8D8]/70 blur-2xl lg:block" />
        <div className="absolute -bottom-24 left-[6%] hidden size-72 rounded-full bg-[#EFE6D4]/70 sm:block" />
        <BotanicalSprig className="absolute top-6 left-3 w-20 text-brand-green/20 sm:left-8 sm:w-24 lg:left-2 lg:w-28" />
        <BotanicalSprig className="absolute bottom-4 left-[31%] hidden w-24 -rotate-12 text-brand-terracotta/25 lg:block xl:left-[34%]" />
      </div>

      <Container className="relative grid items-center gap-10 pt-10 pb-12 sm:pt-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] lg:gap-x-6 lg:py-14 xl:gap-x-8 xl:py-16">
        {/* Copy */}
        <div className="relative z-10 lg:py-4 lg:pr-2">
          <p className="hero-rise inline-flex items-center gap-2 rounded-full border border-brand-green/15 bg-white/70 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-brand-green uppercase shadow-[0_8px_20px_-16px_rgba(23,63,53,0.6)]">
            <Sparkles
              aria-hidden="true"
              className="size-3.5 text-brand-terracotta"
            />
            {hero.badge}
          </p>

          <h1
            id="hero-heading"
            className="hero-rise mt-6 font-display text-[2rem] leading-[1.08] font-bold tracking-[-0.02em] text-brand-green sm:text-[2.65rem] md:text-[2.9rem] lg:text-[2.6rem] xl:text-[3.1rem]"
            style={{ animationDelay: "90ms" }}
          >
            <span className="block">{hero.titleLines[0]}</span>
            <span className="block">{hero.titleLines[1]}</span>
          </h1>

          <p
            className="hero-rise mt-5 max-w-xl text-[15px] leading-[1.75] text-brand-ink/80 sm:text-base"
            style={{ animationDelay: "190ms" }}
          >
            {hero.description}
          </p>

          <div
            className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            style={{ animationDelay: "290ms" }}
          >
            <ActionLink
              href={hero.primaryCta.href}
              size="lg"
              className="w-full sm:w-auto"
            >
              {hero.primaryCta.label}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
              />
            </ActionLink>
            <ActionLink
              href={hero.secondaryCta.href}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              {hero.secondaryCta.label}
            </ActionLink>
          </div>

          <ul
            className="hero-rise mt-8 flex flex-wrap gap-x-5 gap-y-2"
            style={{ animationDelay: "390ms" }}
          >
            {hero.trustPoints.map((point) => (
              <li
                key={point}
                className="flex items-center gap-1.5 text-[13px] font-medium text-brand-ink/75"
              >
                <CircleCheck
                  aria-hidden="true"
                  className="size-4 shrink-0 text-brand-green"
                />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* Photograph — bleeds to the right viewport edge on desktop */}
        <div className="hero-media-bleed relative z-0 mx-auto h-[300px] w-full max-w-xl sm:h-[400px] lg:mx-0 lg:h-[520px] lg:max-w-none xl:h-[560px]">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 -left-5 right-0 hidden rounded-l-[8rem] bg-brand-green lg:block"
          />
          <div
            className="hero-reveal relative h-full w-full overflow-hidden rounded-[2rem] bg-brand-green/10 shadow-[0_34px_60px_-34px_rgba(23,63,53,0.65)] lg:rounded-l-[7.5rem] lg:rounded-r-none"
            style={{ animationDelay: "140ms" }}
          >
            <Image
              src={hero.image.src}
              alt={hero.image.alt}
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 56vw"
              className="object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-brand-green/25 via-transparent to-transparent"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}
