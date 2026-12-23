import { Skeleton } from "@/components/ui/loading"

export default function AuthLoading() {
  return (
    <main className="grid min-h-svh place-items-center bg-brand-cream px-4 py-10" aria-busy="true" aria-label="Loading authentication">
      <div className="w-full max-w-[460px] rounded-[2rem] border border-brand-border/70 bg-white p-6 sm:p-9">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-4 h-9 w-48 max-w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="mt-6 h-11 w-full rounded-full" />
      </div>
    </main>
  )
}
