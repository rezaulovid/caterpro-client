import { Skeleton, TableSkeleton } from "@/components/admin/ui/States"

/** Route-level loading UI shown while a customer page's client view boots. */
export default function CustomerDashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-64 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-[148px] rounded-2xl" />
        ))}
      </div>
      <TableSkeleton rows={5} columns={6} />
    </div>
  )
}
