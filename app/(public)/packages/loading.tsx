import { Container } from "@/components/shared/Container"

export default function PackagesLoading() {
  return (
    <div role="status" aria-label="Loading catering packages">
      <section className="bg-brand-cream py-10 sm:py-14 lg:py-20">
        <Container>
          <div className="h-4 w-44 animate-pulse rounded bg-brand-green/10" />
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="h-4 w-44 animate-pulse rounded bg-brand-green/10" />
              <div className="h-12 w-4/5 animate-pulse rounded bg-brand-green/10" />
              <div className="h-5 w-full animate-pulse rounded bg-brand-green/10" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-brand-green/10" />
              <div className="mt-5 h-11 w-52 animate-pulse rounded-full bg-brand-green/10" />
            </div>
            <div className="aspect-[4/3] animate-pulse rounded-3xl bg-brand-green/10" />
          </div>
        </Container>
      </section>
      <Container className="space-y-5 py-10">
        <div className="mx-auto h-8 w-64 animate-pulse rounded bg-brand-green/10" />
        <div className="h-16 w-full animate-pulse rounded-2xl bg-brand-green/10" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="aspect-[4/5] animate-pulse rounded-2xl bg-brand-green/10"
            />
          ))}
        </div>
      </Container>
      <span className="sr-only">Loading catering packages…</span>
    </div>
  )
}
