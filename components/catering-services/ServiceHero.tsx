import Link from "next/link"
import { ArrowRight, ChevronRight } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { Container } from "@/components/shared/Container"
import { routes } from "@/constants/navigation"

import { ServiceImage } from "./ServiceImage"

export interface ServiceHeroProps {
  title: string
  description: string
  image: string
  imageAlt: string
}

export function ServiceHero({
  title,
  description,
  image,
  imageAlt,
}: ServiceHeroProps) {
  return (
    <section className="relative overflow-hidden bg-brand-cream py-10 sm:py-14 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -right-36 size-[28rem] rounded-full bg-brand-terracotta/10 blur-3xl"
      />
      <Container className="relative">
        <nav aria-label="Breadcrumb" className="mb-7">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-muted sm:text-sm">
            <li>
              <Link
                href={routes.home}
                className="rounded-sm transition-colors hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li className="text-brand-green" aria-current="page">
              {title}
            </li>
          </ol>
        </nav>

        <div className="grid items-center gap-9 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.2em] text-brand-terracotta-dark uppercase">
              CaterPro Catering Services
            </p>
            <h1 className="mt-4 font-display text-[2.55rem] leading-[1.08] font-bold tracking-[-0.025em] text-brand-green text-balance sm:text-5xl lg:text-[3.55rem]">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-muted sm:text-lg">
              {description}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ActionLink href="#available-packages" size="lg">
                Explore Packages
                <ArrowRight aria-hidden="true" className="size-4" />
              </ActionLink>
              <ActionLink href={routes.contact} variant="outline" size="lg">
                Contact CaterPro
              </ActionLink>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute -right-3 -bottom-3 h-full w-full rounded-[1.75rem] border border-brand-terracotta/35 sm:-right-4 sm:-bottom-4"
            />
            <ServiceImage
              src={image}
              alt={imageAlt}
              priority
              sizes="(max-width: 1023px) 100vw, 52vw"
              className="aspect-[4/3] w-full rounded-[1.5rem] shadow-[0_26px_60px_-34px_rgba(23,63,53,0.65)]"
              imageClassName="transition-transform duration-700 ease-out hover:scale-[1.03] motion-reduce:transition-none"
            />
            <div className="absolute right-4 bottom-4 rounded-xl border border-white/60 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-sm sm:right-6 sm:bottom-6">
              <p className="font-display text-sm font-semibold text-brand-green">
                Thoughtfully planned
              </p>
              <p className="mt-0.5 text-xs text-brand-muted">
                Menus for moments worth sharing
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
