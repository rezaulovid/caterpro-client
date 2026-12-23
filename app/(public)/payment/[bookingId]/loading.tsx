import { Skeleton } from "@/components/admin/ui/States"

export default function PaymentLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8"
      aria-busy="true"
    >
      <Skeleton className="h-44 w-full rounded-[1.4rem] sm:h-48" />
      <div
        role="status"
        aria-label="Loading payment checkout"
        className="grid gap-5 lg:grid-cols-2"
      >
        <div className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-5 shadow-admin-card">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="mt-5 h-40 w-full rounded-xl" />
          <Skeleton className="mt-5 h-4 w-full" />
          <Skeleton className="mt-3 h-4 w-4/5" />
          <Skeleton className="mt-6 h-24 w-full rounded-xl" />
        </div>
        <div className="rounded-[1.35rem] border border-admin-line bg-admin-ivory p-5 shadow-admin-card">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="mt-5 h-32 w-full rounded-xl" />
          <Skeleton className="mt-4 h-14 w-full rounded-xl" />
          <Skeleton className="mt-4 h-11 w-full rounded-xl" />
        </div>
        <span className="sr-only">Loading payment checkout…</span>
      </div>
    </div>
  )
}
