import Image from "next/image"
import { ArrowUpRight, ChefHat, UserRound } from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"

const audiences = [
  {
    title: "For customers",
    description:
      "Discover catering packages, compare the details, and send booking requests for the occasions that matter to you.",
    icon: UserRound,
  },
  {
    title: "For catering managers",
    description:
      "Present services and package information, then keep booking activity organized through a dedicated workspace.",
    icon: ChefHat,
  },
]

export function OurStory() {
  return (
    <section
      aria-labelledby="our-story-heading"
      className="border-y border-brand-border/70 bg-white py-12 sm:py-16 lg:py-20"
    >
      <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.96fr)_minmax(0,1.04fr)] lg:gap-14">
        <div className="reveal-on-scroll relative mx-auto w-full max-w-xl lg:mx-0">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-[2.4rem] rounded-tr-[5rem] bg-brand-cream sm:-inset-4"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-tr-[4.25rem] bg-brand-cream shadow-[0_30px_54px_-32px_rgba(23,63,53,0.55)]">
            <Image
              src="/images/home/partner-chef.jpg"
              alt="A chef preparing food in a professional kitchen"
              fill
              sizes="(max-width: 1023px) 100vw, 46vw"
              className="object-cover"
            />
          </div>
          <span className="absolute -right-1 -bottom-4 flex size-14 items-center justify-center rounded-2xl bg-brand-green text-brand-cream shadow-[0_20px_36px_-20px_rgba(23,63,53,0.85)] sm:-right-3 sm:size-16">
            <ArrowUpRight aria-hidden="true" className="size-7" />
          </span>
        </div>

        <div className="reveal-on-scroll">
          <SectionHeading
            id="our-story-heading"
            title="A better connection between people and catering"
            align="left"
          />
          <div className="mt-5 space-y-4 text-[15px] leading-[1.8] text-brand-muted">
            <p>
              Planning an event means making many choices. CaterPro brings
              catering discovery and booking management together, helping
              customers explore available services and helping managers keep
              their offerings and booking activity in view.
            </p>
            <p>
              The platform was created to make the path from finding a package
              to coordinating a booking clearer for everyone involved. Instead
              of scattered details, customers and catering managers can use a
              shared process designed around the event.
            </p>
          </div>

          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {audiences.map(({ title, description, icon: Icon }) => (
              <li
                key={title}
                className="rounded-2xl border border-brand-border/80 bg-brand-cream/55 p-4 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-green/25 hover:shadow-[0_18px_34px_-26px_rgba(23,63,53,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-white text-brand-terracotta-dark ring-1 ring-brand-terracotta/15">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-brand-green">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-muted">
                  {description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}
