import { CategoryCard } from "@/components/home/CategoryCard"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { cateringCategories, homeContent } from "@/constants/home"

const content = homeContent.categories

/**
 * Occasion-based category grid. Each card links to `/packages?category=<slug>`;
 * slugs mirror the navbar's service filters and are never database ids.
 */
export function PopularCategories() {
  return (
    <section
      aria-labelledby="categories-heading"
      className="relative py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="categories-heading"
            title={content.title}
            description={content.description}
          />
        </div>

        <ul
          role="list"
          className="reveal-on-scroll mt-8 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-5"
        >
          {cateringCategories.map((category) => (
            <li
              key={category.id}
              className="flex last:sm:col-span-2 last:lg:col-span-1"
            >
              <CategoryCard
                category={category}
                exploreLabel={content.exploreLabel}
                className="w-full"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
