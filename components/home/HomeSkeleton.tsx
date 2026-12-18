import { Container } from "@/components/shared/Container"
import { cn } from "@/lib/utils"

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-lg bg-brand-green/10 motion-reduce:animate-none",
        className
      )}
    />
  )
}

function HeadingSkeleton() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
      <SkeletonBlock className="h-8 w-72 max-w-full sm:h-9" />
      <SkeletonBlock className="h-4 w-80 max-w-full" />
    </div>
  )
}

function PackageGridSkeleton() {
  return (
    <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white"
        >
          <SkeletonBlock className="aspect-[16/10] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <SkeletonBlock className="h-6 w-3/4" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
            <SkeletonBlock className="mt-5 h-7 w-1/2" />
            <SkeletonBlock className="h-4 w-2/5" />
            <SkeletonBlock className="mt-5 h-10 w-full rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Suspense fallback for the featured packages section. */
export function FeaturedPackagesSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Loading signature packages"
      className="py-10 sm:py-12 lg:py-14"
    >
      <span className="sr-only">Loading signature packages…</span>
      <Container aria-hidden="true">
        <HeadingSkeleton />
        <PackageGridSkeleton />
      </Container>
    </section>
  )
}

/** Suspense fallback for the testimonials section. */
export function TestimonialsSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Loading customer testimonials"
      className="py-10 sm:py-12 lg:py-16"
    >
      <span className="sr-only">Loading customer testimonials…</span>
      <Container aria-hidden="true">
        <HeadingSkeleton />
        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-11 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-brand-border bg-white p-6"
            >
              <div className="flex items-center gap-3.5">
                <SkeletonBlock className="size-12 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-1/2" />
                  <SkeletonBlock className="h-3 w-1/3" />
                </div>
              </div>
              <SkeletonBlock className="mt-5 h-4 w-28" />
              <div className="mt-4 space-y-2.5">
                <SkeletonBlock className="h-4 w-full" />
                <SkeletonBlock className="h-4 w-11/12" />
                <SkeletonBlock className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

/**
 * Route-level loading skeleton for the homepage (used by `loading.tsx`). It
 * mirrors the hero and the main content sections so navigation feels instant
 * without layout jumps.
 */
export function HomeSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading the CaterPro homepage"
      className="bg-brand-cream"
    >
      <span className="sr-only">Loading the CaterPro homepage…</span>

      <div aria-hidden="true">
        {/* Hero */}
        <section className="overflow-hidden">
          <Container className="grid items-center gap-10 pt-10 pb-12 sm:pt-12 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] lg:gap-x-6 lg:py-14 xl:py-16">
            <div className="space-y-5">
              <SkeletonBlock className="h-7 w-56 max-w-full rounded-full" />
              <div className="space-y-3">
                <SkeletonBlock className="h-11 w-full max-w-md sm:h-12" />
                <SkeletonBlock className="h-11 w-11/12 max-w-md sm:h-12" />
              </div>
              <div className="space-y-2.5 pt-1">
                <SkeletonBlock className="h-4 w-full max-w-lg" />
                <SkeletonBlock className="h-4 w-full max-w-lg" />
                <SkeletonBlock className="h-4 w-3/4 max-w-lg" />
              </div>
              <div className="flex flex-col gap-3 pt-3 sm:flex-row">
                <SkeletonBlock className="h-12 w-full rounded-full sm:w-56" />
                <SkeletonBlock className="h-12 w-full rounded-full sm:w-52" />
              </div>
            </div>
            <SkeletonBlock className="h-[300px] w-full rounded-[2rem] sm:h-[400px] lg:h-[520px] lg:rounded-l-[7.5rem] lg:rounded-r-none xl:h-[560px]" />
          </Container>
        </section>

        {/* Featured packages */}
        <section>
          <Container>
            <HeadingSkeleton />
            <PackageGridSkeleton />
          </Container>
        </section>

        {/* Categories */}
        <section className="pt-12 sm:pt-14 lg:pt-16">
          <Container>
            <HeadingSkeleton />
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-5">
              {Array.from({ length: 5 }, (_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-48 w-full rounded-2xl"
                />
              ))}
            </div>
          </Container>
        </section>

        {/* Workflow */}
        <section className="pt-12 sm:pt-14 lg:pt-16">
          <Container>
            <HeadingSkeleton />
            <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-11 lg:grid-cols-4 lg:gap-6">
              {Array.from({ length: 4 }, (_, index) => (
                <SkeletonBlock
                  key={index}
                  className="h-44 w-full rounded-2xl"
                />
              ))}
            </div>
          </Container>
        </section>
      </div>
    </div>
  )
}
