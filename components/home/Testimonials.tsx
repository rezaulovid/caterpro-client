import { MessageSquareHeart } from "lucide-react"

import { RetryButton } from "@/components/home/RetryButton"
import { TestimonialsCarousel } from "@/components/home/TestimonialsCarousel"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { homeContent } from "@/constants/home"
import { getApprovedTestimonials } from "@/services/testimonial.service"

const content = homeContent.testimonials

/**
 * Customer testimonials. Reviews come only from the backend and must be
 * approved/published; nothing is fabricated. When no approved reviews exist
 * the section shows an editorial empty state instead of sample quotes.
 */
export async function Testimonials() {
  const result = await getApprovedTestimonials()

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="relative overflow-x-clip py-10 sm:py-12 lg:py-16"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="testimonials-heading"
            title={content.title}
            description={content.description}
          />
        </div>

        {!result.ok ? (
          <div
            role="alert"
            className="mx-auto mt-9 flex max-w-2xl flex-col items-center rounded-2xl border border-brand-border bg-white px-6 py-10 text-center shadow-[0_18px_40px_-32px_rgba(23,63,53,0.45)] sm:px-10"
          >
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark"
            >
              <MessageSquareHeart className="size-6" strokeWidth={1.8} />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-brand-ink">
              {content.errorTitle}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
              {result.error || content.errorDescription}
            </p>
            <RetryButton className="mt-6" />
          </div>
        ) : result.data.length === 0 ? (
          <div className="reveal-on-scroll mx-auto mt-9 flex max-w-2xl flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-white/70 px-6 py-11 text-center sm:px-10">
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-full bg-brand-cream text-brand-green"
            >
              <MessageSquareHeart className="size-6" strokeWidth={1.8} />
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold text-brand-ink">
              {content.emptyTitle}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
              {content.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="reveal-on-scroll mt-9 lg:mt-11">
            <TestimonialsCarousel testimonials={result.data} />
          </div>
        )}
      </Container>
    </section>
  )
}
