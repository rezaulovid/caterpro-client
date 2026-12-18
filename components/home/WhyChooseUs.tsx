import Image from "next/image"

import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { FeatureCard } from "@/components/home/FeatureCard"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { homeContent, whyChooseFeatures } from "@/constants/home"

const content = homeContent.whyChooseUs

/**
 * Split "Why Choose CaterPro" band: introduction and plated-food photograph on
 * the left, the five verified benefits on the right. Sits on a white surface
 * to give the cream page a quiet editorial rhythm change.
 */
export function WhyChooseUs() {
  return (
    <section
      aria-labelledby="why-choose-us-heading"
      className="relative overflow-x-clip border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20"
    >
      <BotanicalSprig className="absolute top-6 -right-6 hidden w-28 -scale-x-100 text-brand-green/15 lg:block" />

      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-14 xl:gap-16">
        {/* Introduction + photograph */}
        <div className="reveal-on-scroll relative">
          <SectionHeading
            id="why-choose-us-heading"
            title={content.title}
            description={content.description}
            align="left"
          />

          <div className="relative mt-8">
            <div
              aria-hidden="true"
              className="absolute -inset-x-3 -inset-y-3 rounded-[2.35rem] rounded-tr-[5rem] bg-brand-cream"
            />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-tr-[4.25rem] bg-brand-cream shadow-[0_30px_54px_-32px_rgba(23,63,53,0.55)]">
              <Image
                src={content.image.src}
                alt={content.image.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 46vw"
                className="object-cover"
              />
            </div>

            <div className="absolute -right-3 -bottom-5 rounded-2xl bg-brand-green px-5 py-3.5 text-brand-cream shadow-[0_20px_36px_-20px_rgba(23,63,53,0.85)] sm:-right-5">
              <p className="font-display text-[1.35rem] leading-none font-bold text-white">
                {content.badge.value}
              </p>
              <p className="mt-1.5 text-[10px] font-semibold tracking-[0.14em] text-brand-cream/80 uppercase">
                {content.badge.label}
              </p>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <ul
          role="list"
          className="reveal-on-scroll grid list-none gap-3"
        >
          {whyChooseFeatures.map((feature) => (
            <FeatureCard key={feature.id} feature={feature} />
          ))}
        </ul>
      </Container>
    </section>
  )
}
