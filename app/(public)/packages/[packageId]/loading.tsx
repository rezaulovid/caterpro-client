import { Container } from "@/components/shared/Container"

export default function PackageDetailsLoading() {
  return (
    <div role="status" aria-label="Loading package details">
      <section className="bg-brand-cream py-10 sm:py-14">
        <Container>
          <div className="h-4 w-44 animate-pulse rounded bg-brand-green/10" />
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="h-4 w-32 animate-pulse rounded bg-brand-green/10" />
              <div className="h-12 w-4/5 animate-pulse rounded bg-brand-green/10" />
              <div className="h-5 w-full animate-pulse rounded bg-brand-green/10" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-brand-green/10" />
              <div className="mt-6 h-11 w-52 animate-pulse rounded-full bg-brand-green/10" />
            </div>
            <div className="aspect-[16/10] animate-pulse rounded-3xl bg-brand-green/10" />
          </div>
        </Container>
      </section>
      <Container className="space-y-4 py-10">
        <div className="h-8 w-64 animate-pulse rounded bg-brand-green/10" />
        <div className="h-28 w-full animate-pulse rounded-2xl bg-brand-green/10" />
      </Container>
      <span className="sr-only">Loading package details…</span>
    </div>
  )
}
