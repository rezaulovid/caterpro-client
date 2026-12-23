"use client"

import Link from "next/link"
import { CircleAlert, RotateCcw } from "lucide-react"

export default function PaymentError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4 py-10">
      <section
        role="alert"
        className="w-full max-w-lg rounded-[1.35rem] border border-admin-line bg-admin-ivory p-6 text-center shadow-admin-card sm:p-8"
      >
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-[#fdeceb] text-admin-danger">
          <CircleAlert aria-hidden="true" className="size-5" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-admin-ink">
          Payment page unavailable
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-admin-muted">
          We couldn’t prepare this checkout. Please retry or return to My
          Payments.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-admin-forest px-5 text-sm font-semibold text-white hover:bg-admin-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-forest"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </button>
          <Link
            href="/dashboard/customer/payments"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-admin-line bg-white px-5 text-sm font-semibold text-admin-forest hover:bg-admin-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-forest"
          >
            My Payments
          </Link>
        </div>
      </section>
    </main>
  )
}
