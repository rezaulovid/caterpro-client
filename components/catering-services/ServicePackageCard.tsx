import { ChevronDown, UsersRound } from "lucide-react"

import { formatBDT } from "@/lib/utils"
import type { CateringServicePackage } from "@/types/catering-services"

import { ServiceImage } from "./ServiceImage"

export interface ServicePackageCardProps {
  cateringPackage: CateringServicePackage
}

export function ServicePackageCard({
  cateringPackage,
}: ServicePackageCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-[0_14px_34px_-24px_rgba(23,63,53,0.45)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-green/25 hover:shadow-[0_26px_46px_-26px_rgba(23,63,53,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <ServiceImage
        src={cateringPackage.image}
        alt={cateringPackage.imageAlt}
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 360px"
        className="aspect-[16/10] w-full bg-brand-cream"
        imageClassName="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-snug font-semibold text-brand-ink">
          {cateringPackage.name}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-brand-muted">
          {cateringPackage.description}
        </p>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.13em] text-brand-muted uppercase">
              Price per person
            </p>
            <p className="mt-1 font-display text-2xl leading-none font-bold text-brand-green">
              {formatBDT(cateringPackage.pricePerPerson)}
            </p>
          </div>
          {cateringPackage.minimumGuests > 0 ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-muted">
              <UsersRound
                aria-hidden="true"
                className="size-4 text-brand-terracotta-dark"
              />
              Min. {cateringPackage.minimumGuests} guests
            </p>
          ) : null}
        </div>

        <div className="mt-4 border-t border-brand-border/80 pt-4">
          <p className="text-[10px] font-bold tracking-[0.13em] text-brand-muted uppercase">
            Included menu items
          </p>
          {cateringPackage.menuItems.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {cateringPackage.menuItems.map((item) => (
                <li
                  key={item.id}
                  className="rounded-full bg-brand-cream px-2.5 py-1 text-[11px] leading-snug text-brand-ink"
                  title={item.description || undefined}
                >
                  {item.name}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-brand-muted">
              Menu details are not available for this package.
            </p>
          )}
        </div>

        <details className="group/details mt-auto pt-4">
          <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-brand-green/25 px-4 py-2.5 text-sm font-semibold text-brand-green outline-none transition-colors hover:bg-brand-green/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green marker:hidden [&::-webkit-details-marker]:hidden">
            View Details
            <ChevronDown
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 group-open/details:rotate-180 motion-reduce:transition-none"
            />
          </summary>
          <div className="mt-3 space-y-3 rounded-xl bg-brand-cream/55 p-4 text-sm leading-relaxed text-brand-muted">
            {cateringPackage.menuItems.length > 0 ? (
              <ul className="space-y-2">
                {cateringPackage.menuItems.map((item) => (
                  <li key={item.id}>
                    <span className="font-semibold text-brand-ink">
                      {item.name}
                    </span>
                    <span className="text-xs"> · {item.foodCategory}</span>
                    {item.description ? (
                      <p className="mt-0.5 text-xs leading-relaxed">
                        {item.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {cateringPackage.additionalInfo ? (
              <p className="border-t border-brand-border/80 pt-3">
                {cateringPackage.additionalInfo}
              </p>
            ) : null}
          </div>
        </details>
      </div>
    </article>
  )
}
