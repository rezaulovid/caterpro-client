import Link from "next/link"
import { ArrowLeft, SearchX } from "lucide-react"

export default function NotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-brand-cream px-4 py-16 text-brand-ink">
      <section className="w-full max-w-lg rounded-[2rem] border border-brand-border/70 bg-white px-6 py-10 text-center shadow-[0_24px_60px_-36px_rgba(23,63,53,0.45)] sm:px-10" aria-labelledby="not-found-heading">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-brand-cream text-brand-green">
          <SearchX aria-hidden="true" className="size-7" />
        </span>
        <p className="mt-5 text-xs font-bold tracking-[0.16em] text-brand-terracotta-dark uppercase">404 error</p>
        <h1 id="not-found-heading" className="mt-2 font-display text-3xl font-bold text-brand-green">
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-brand-muted">
          The page you requested does not exist or may have moved.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Return to homepage
        </Link>
      </section>
    </main>
  )
}
