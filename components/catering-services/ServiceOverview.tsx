import { Check, Sparkles } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { CateringServiceContent } from "@/types/catering-services"

import { ServiceImage } from "./ServiceImage"

export interface ServiceOverviewProps {
  content: CateringServiceContent
}

export function ServiceOverview({ content }: ServiceOverviewProps) {
  return (
    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <SectionHeading
              align="left"
              title={content.overviewTitle}
              description={content.overview[0]}
              titleClassName="text-[1.8rem] sm:text-[2.25rem]"
            />
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-brand-muted sm:text-[15px]">
              {content.overview.slice(1).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-brand-green">
                  {content.includesTitle}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {content.includedServices.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-brand-ink"
                    >
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-brand-terracotta-dark"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-brand-green">
                  {content.benefitsTitle}
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {content.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-brand-ink"
                    >
                      <Sparkles
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-brand-terracotta-dark"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {content.overviewImages.map((image, index) => (
              <ServiceImage
                key={image.src}
                src={image.src}
                alt={image.alt}
                sizes="(max-width: 640px) 45vw, (max-width: 1023px) 40vw, 28vw"
                className={[
                  "w-full rounded-2xl shadow-[0_18px_38px_-28px_rgba(23,63,53,0.5)]",
                  index === 0
                    ? "col-span-2 aspect-[16/9]"
                    : "aspect-[4/3]",
                ].join(" ")}
              />
            ))}
            <div className="flex aspect-[4/3] flex-col justify-center rounded-2xl border border-brand-terracotta/20 bg-brand-cream/75 p-4 sm:p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-white text-brand-terracotta shadow-sm">
                <Sparkles aria-hidden="true" className="size-5" />
              </span>
              <p className="mt-3 font-display text-lg leading-snug font-semibold text-brand-green sm:text-xl">
                Made for your occasion
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-muted sm:text-sm">
                Compare real package menus and share your event requirements
                with the catering manager.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
