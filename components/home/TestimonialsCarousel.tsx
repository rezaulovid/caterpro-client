"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { TestimonialCard } from "@/components/home/TestimonialCard"
import { homeContent } from "@/constants/home"
import { cn } from "@/lib/utils"
import type { Testimonial } from "@/types/home"

const labels = homeContent.testimonials.carousel

export interface TestimonialsCarouselProps {
  testimonials: Testimonial[]
}

interface ScrollState {
  canScrollPrev: boolean
  canScrollNext: boolean
}

const controlButtonClassName =
  "flex size-11 items-center justify-center rounded-full border border-brand-green/25 bg-white text-brand-green shadow-[0_10px_20px_-16px_rgba(23,63,53,0.6)] outline-none transition-[background-color,border-color,color,opacity] duration-200 hover:border-brand-green hover:bg-brand-green hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-brand-green/25 disabled:hover:bg-white disabled:hover:text-brand-green motion-reduce:transition-none"

/**
 * Scroll-snap testimonial carousel: one card per view on mobile, two on
 * tablet and three on desktop, with accessible prev/next buttons and dots.
 * Controls only appear when the track actually overflows.
 */
export function TestimonialsCarousel({
  testimonials,
}: TestimonialsCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [scrollState, setScrollState] = useState<ScrollState>({
    canScrollPrev: false,
    canScrollNext: testimonials.length > 1,
  })

  const updateScrollState = useCallback(() => {
    const track = trackRef.current
    if (!track) return

    const maxScroll = track.scrollWidth - track.clientWidth
    const canScrollPrev = track.scrollLeft > 4
    const canScrollNext = track.scrollLeft < maxScroll - 4

    const cards = Array.from(
      track.querySelectorAll<HTMLElement>("[data-testimonial-card]")
    )

    let closestIndex = 0
    let closestDistance = Number.POSITIVE_INFINITY

    cards.forEach((card, index) => {
      const distance = Math.abs(card.offsetLeft - track.scrollLeft)
      if (distance < closestDistance) {
        closestDistance = distance
        closestIndex = index
      }
    })

    setScrollState((previous) =>
      previous.canScrollPrev === canScrollPrev &&
      previous.canScrollNext === canScrollNext
        ? previous
        : { canScrollPrev, canScrollNext }
    )
    setActiveIndex((previous) =>
      previous === closestIndex ? previous : closestIndex
    )
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const frameId = window.requestAnimationFrame(updateScrollState)

    track.addEventListener("scroll", updateScrollState, { passive: true })
    const resizeObserver = new ResizeObserver(updateScrollState)
    resizeObserver.observe(track)

    return () => {
      window.cancelAnimationFrame(frameId)
      track.removeEventListener("scroll", updateScrollState)
      resizeObserver.disconnect()
    }
  }, [updateScrollState])

  const scrollToIndex = (index: number) => {
    const track = trackRef.current
    if (!track) return

    const clampedIndex = Math.min(
      Math.max(index, 0),
      testimonials.length - 1
    )
    const card = track.querySelectorAll<HTMLElement>(
      "[data-testimonial-card]"
    )[clampedIndex]
    if (!card) return

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    track.scrollTo({
      left: card.offsetLeft,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    })
  }

  const showControls =
    testimonials.length > 1 &&
    (scrollState.canScrollPrev || scrollState.canScrollNext)

  return (
    <div className="relative">
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={labels.regionLabel}
        tabIndex={0}
        className="no-scrollbar relative -mx-1 flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto px-1 py-2 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green sm:gap-6"
      >
        {testimonials.map((testimonial, index) => (
          <div
            key={testimonial.id}
            data-testimonial-card
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${testimonials.length}`}
            className="flex w-[88%] shrink-0 snap-start sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
          >
            <TestimonialCard testimonial={testimonial} />
          </div>
        ))}
      </div>

      {showControls && (
        <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={!scrollState.canScrollPrev}
            aria-label={labels.previousLabel}
            className={controlButtonClassName}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>

          <div className="flex items-center gap-0.5">
            {testimonials.map((testimonial, index) => {
              const isActive = index === activeIndex

              return (
                <button
                  key={testimonial.id}
                  type="button"
                  onClick={() => scrollToIndex(index)}
                  aria-label={`${labels.goToLabel} ${index + 1}`}
                  aria-current={isActive ? "true" : undefined}
                  className="flex size-7 items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-2 rounded-full transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none",
                      isActive
                        ? "w-6 bg-brand-terracotta"
                        : "w-2 bg-brand-green/20"
                    )}
                  />
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={!scrollState.canScrollNext}
            aria-label={labels.nextLabel}
            className={controlButtonClassName}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      )}
    </div>
  )
}
