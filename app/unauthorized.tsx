import Link from "next/link"
import { LockKeyhole } from "lucide-react"

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-brand-cream px-4 py-16 text-brand-ink">
      <section className="w-full max-w-lg rounded-[2rem] border border-brand-border/70 bg-white px-6 py-10 text-center shadow-[0_24px_60px_-36px_rgba(23,63,53,0.45)] sm:px-10" aria-labelledby="unauthorized-heading">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-brand-terracotta/10 text-brand-terracotta-dark">
          <LockKeyhole aria-hidden="true" className="size-7" />
        </span>
        <p className="mt-5 text-xs font-bold tracking-[0.16em] text-brand-terracotta-dark uppercase">401 error</p>
        <h1 id="unauthorized-heading" className="mt-2 font-display text-3xl font-bold text-brand-green">
          Access requires sign-in
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-brand-muted">
          Sign in to continue, or return to the homepage.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/login" className="inline-flex h-11 items-center justify-center rounded-full bg-brand-green px-6 text-sm font-semibold text-white hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green">
            Sign in
          </Link>
          <Link href="/" className="inline-flex h-11 items-center justify-center rounded-full border border-brand-border bg-white px-6 text-sm font-semibold text-brand-green hover:bg-brand-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green">
            Return to homepage
          </Link>
        </div>
      </section>
    </main>
  )
}
