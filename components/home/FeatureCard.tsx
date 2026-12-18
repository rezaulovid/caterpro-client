import { Check } from "lucide-react"

import type { WhyChooseFeature } from "@/types/home"

export interface FeatureCardProps {
  feature: WhyChooseFeature
}

/**
 * One benefit row in the "Why Choose CaterPro" list: forest-green check mark,
 * title and supporting copy.
 */
export function FeatureCard({ feature }: FeatureCardProps) {
  return (
    <li className="group flex gap-4 rounded-2xl border border-brand-border/70 bg-brand-cream/45 p-4 transition-[border-color,background-color,box-shadow] duration-200 ease-out hover:border-brand-green/25 hover:bg-brand-cream/80 hover:shadow-[0_16px_30px_-26px_rgba(23,63,53,0.5)] sm:p-5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-green text-white shadow-[0_8px_16px_-10px_rgba(23,63,53,0.9)] transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      >
        <Check className="size-4" strokeWidth={3} />
      </span>
      <div className="min-w-0">
        <h3 className="text-[15px] leading-snug font-semibold text-brand-ink sm:text-base">
          {feature.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-brand-muted">
          {feature.description}
        </p>
      </div>
    </li>
  )
}
