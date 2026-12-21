import {
  CardGridSkeleton,
  Skeleton,
  TableSkeleton,
} from "@/components/admin/ui/States"

/** Route-level loading UI shown while a manager page's client view boots. */
export default function ManagerDashboardLoading() {
  return (
    <div className="space-y-5 sm:space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <CardGridSkeleton cards={6} />
      <TableSkeleton rows={6} columns={6} />
    </div>
  )
}
