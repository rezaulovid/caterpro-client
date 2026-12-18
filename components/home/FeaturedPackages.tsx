import { ArrowRight, Info, PackageSearch, TriangleAlert } from "lucide-react"

import { ActionLink } from "@/components/home/ActionLink"
import { PackageCard } from "@/components/home/PackageCard"
import { RetryButton } from "@/components/home/RetryButton"
import { Container } from "@/components/shared/Container"
import { SectionHeading } from "@/components/shared/SectionHeading"
import { homeContent } from "@/constants/home"
import { getFeaturedPackages } from "@/services/package.service"

const content = homeContent.featuredPackages

/**
 * Featured catering packages. Async server component: the data service decides
 * whether to call the configured backend or return the labelled preview set,
 * and this component renders the loading (via Suspense), success, empty and
 * error states. Wrap in `<Suspense>` for the loading skeleton.
 */
export async function FeaturedPackages() {
  const result = await getFeaturedPackages()

  return (
    <section
      aria-labelledby="featured-packages-heading"
      className="relative py-10 sm:py-12 lg:py-14"
    >
      <Container>
        <div className="reveal-on-scroll">
          <SectionHeading
            id="featured-packages-heading"
            title={content.title}
            description={content.description}
          />
        </div>

        {!result.ok ? (
          <PackagesErrorState message={result.error || content.errorFallbackMessage} />
        ) : result.data.length === 0 ? (
          <PackagesEmptyState />
        ) : (
          <>
            <ul
              role="list"
              className="reveal-on-scroll mt-9 grid list-none grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4 lg:gap-6"
            >
              {result.data.map((cateringPackage) => (
                <li key={cateringPackage.id} className="flex h-auto">
                  <PackageCard
                    cateringPackage={cateringPackage}
                    viewDetailsLabel={content.viewDetailsLabel}
                    className="w-full"
                  />
                </li>
              ))}
            </ul>

            <div className="reveal-on-scroll mt-9 flex flex-col items-center gap-3">
              <ActionLink href={content.exploreAllHref} variant="outline">
                {content.exploreAllLabel}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                />
              </ActionLink>

              {result.source === "preview" && (
                <p className="flex max-w-xl items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-brand-muted">
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-brand-terracotta-dark"
                  />
                  <span>{content.previewNotice}</span>
                </p>
              )}
            </div>
          </>
        )}
      </Container>
    </section>
  )
}

function PackagesErrorState({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mx-auto mt-9 flex max-w-xl flex-col items-center rounded-2xl border border-brand-terracotta/25 bg-white px-6 py-10 text-center shadow-[0_20px_44px_-32px_rgba(23,63,53,0.45)] sm:px-10"
    >
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark"
      >
        <TriangleAlert className="size-6" strokeWidth={1.8} />
      </span>
      <h3 className="mt-5 font-display text-2xl font-semibold text-brand-ink">
        {content.errorTitle}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
        {message}
      </p>
      <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
        <RetryButton />
        <ActionLink href={content.exploreAllHref} variant="outline">
          {content.errorBrowseLabel}
        </ActionLink>
      </div>
    </div>
  )
}

function PackagesEmptyState() {
  return (
    <div className="mx-auto mt-9 flex max-w-xl flex-col items-center rounded-2xl border border-dashed border-brand-green/25 bg-white/70 px-6 py-11 text-center sm:px-10">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-brand-cream text-brand-green"
      >
        <PackageSearch className="size-6" strokeWidth={1.8} />
      </span>
      <h3 className="mt-5 font-display text-2xl font-semibold text-brand-ink">
        {content.emptyTitle}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
        {content.emptyDescription}
      </p>
      <ActionLink href={content.exploreAllHref} className="mt-6">
        {content.exploreAllLabel}
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
        />
      </ActionLink>
    </div>
  )
}
