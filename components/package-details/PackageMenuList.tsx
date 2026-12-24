import { UtensilsCrossed } from "lucide-react"

import { ServiceImage } from "@/components/catering-services/ServiceImage"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { CustomerPackage } from "@/types/customer"

export interface PackageMenuListProps {
  cateringPackage: CustomerPackage
}

export function PackageMenuList({ cateringPackage }: PackageMenuListProps) {
  const categories = new Map<string, CustomerPackage["menuItems"]>()
  for (const item of cateringPackage.menuItems) {
    const category = item.foodCategory.trim()
    if (!category) continue
    const items = categories.get(category) ?? []
    items.push(item)
    categories.set(category, items)
  }

  return (
    <section
      id="package-menu"
      aria-labelledby="package-menu-heading"
      className="scroll-mt-24 bg-brand-cream/55 py-10 sm:py-14"
    >
      <Container>
        <SectionHeading
          id="package-menu-heading"
          title="Included menu"
          description="Menu categories and dishes shown here come directly from this package."
        />
        {categories.size === 0 ? (
          <p className="mx-auto mt-7 max-w-2xl rounded-2xl border border-dashed border-brand-green/25 bg-white/70 px-5 py-8 text-center text-sm leading-relaxed text-brand-muted">
            This package does not list menu items yet. Contact the catering
            manager to ask about the menu.
          </p>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-9 lg:grid-cols-3">
            {Array.from(categories, ([category, items]) => (
              <section
                key={category}
                className="rounded-2xl border border-brand-border bg-white p-5 shadow-[0_12px_30px_-24px_rgba(23,63,53,0.5)]"
              >
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-brand-green">
                  <UtensilsCrossed
                    aria-hidden="true"
                    className="size-4 text-brand-terracotta-dark"
                  />
                  {category}
                </h3>
                <ul className="mt-4 space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 border-t border-brand-border/70 pt-3 first:border-0 first:pt-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-brand-ink">
                          {item.name}
                        </p>
                        {item.description ? (
                          <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                      {item.image ? (
                        <ServiceImage
                          src={item.image}
                          alt={item.name}
                          sizes="72px"
                          className="size-16 shrink-0 rounded-lg border border-brand-border"
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Container>
    </section>
  )
}
