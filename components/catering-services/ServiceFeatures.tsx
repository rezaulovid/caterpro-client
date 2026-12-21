import {
  Building2,
  CakeSlice,
  CalendarDays,
  ChefHat,
  Flame,
  Heart,
  Sparkles,
  Trees,
  UtensilsCrossed,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type {
  CateringServiceContent,
  ServiceFeatureIcon,
} from "@/types/catering-services"

const featureIcons: Record<ServiceFeatureIcon, LucideIcon> = {
  calendar: CalendarDays,
  chef: ChefHat,
  sparkles: Sparkles,
  utensils: UtensilsCrossed,
  building: Building2,
  cake: CakeSlice,
  outdoor: Trees,
  users: UsersRound,
  heart: Heart,
  flame: Flame,
}

export interface ServiceFeaturesProps {
  content: CateringServiceContent
}

export function ServiceFeatures({ content }: ServiceFeaturesProps) {
  return (
    <section className="bg-brand-cream/65 py-12 sm:py-16 lg:py-20">
      <Container>
        <SectionHeading
          title={`Made for ${content.title.toLowerCase()}`}
          description="Explore the service options and package details available for your event."
        />
        <ul className="mt-8 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {content.features.map((feature) => {
            const Icon = featureIcons[feature.icon]
            return (
              <li
                key={feature.title}
                className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_12px_30px_-24px_rgba(23,63,53,0.55)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-[0_24px_40px_-28px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand-cream text-brand-terracotta-dark">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.7} />
                </span>
                <h3 className="mt-4 font-display text-lg leading-snug font-semibold text-brand-green">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  {feature.description}
                </p>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
