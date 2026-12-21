import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import type { CateringServiceContent } from "@/types/catering-services"

import { ServiceImage } from "./ServiceImage"

export interface ServiceGalleryProps {
  content: CateringServiceContent
}

export function ServiceGallery({ content }: ServiceGalleryProps) {
  return (
    <section className="bg-brand-cream/65 py-12 sm:py-16 lg:py-20">
      <Container>
        <SectionHeading
          title={`${content.title} gallery`}
          description="A glimpse of the food and event settings that inspire this service."
        />
        <ul className="mt-8 grid list-none grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-4">
          {content.gallery.map((image, index) => (
            <li
              key={image.src}
              className={index === 0 ? "sm:col-span-2 lg:col-span-1" : ""}
            >
              <ServiceImage
                src={image.src}
                alt={image.alt}
                sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                className="aspect-[4/3] w-full rounded-2xl shadow-[0_18px_38px_-28px_rgba(23,63,53,0.55)]"
                imageClassName="transition-transform duration-700 ease-out hover:scale-[1.04] motion-reduce:transition-none"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
