import {
  CardGridSkeleton,
  Skeleton,
  TableSkeleton,
} from "@/components/ui/loading"

export default function AppLoading() {
  return (
    <main className="mx-auto min-h-svh max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
      <div className="space-y-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-72 max-w-full" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <CardGridSkeleton cards={3} className="mt-8" />
      <div className="mt-8">
        <TableSkeleton />
      </div>
    </main>
  )
}
