import {
  AlertTriangle,
  Inbox,
  LockKeyhole,
  RefreshCw,
  type LucideIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

import { AdminButton } from "./Button"

export function Skeleton({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={cn("animate-pulse rounded-lg bg-admin-line/60", className)}
    />
  )
}

export interface TableSkeletonProps {
  rows?: number
  columns?: number
  className?: string
}

/** Card-shaped loading skeleton for admin data tables. */
export function TableSkeleton({
  rows = 5,
  columns = 5,
  className,
}: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading data"
      className={cn(
        "overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card",
        className
      )}
    >
      <div
        className="hidden gap-4 border-b border-admin-line bg-admin-cream/60 px-5 py-3.5 sm:grid"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-2/3" />
        ))}
      </div>
      <div className="divide-y divide-admin-line/70">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid grid-cols-2 gap-3 px-5 py-4 sm:gap-4"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, columnIndex) => (
              <Skeleton
                key={columnIndex}
                className={cn(
                  "h-4",
                  columnIndex === 0 ? "w-4/5" : "w-3/5",
                  columnIndex > 1 && "hidden sm:block"
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export interface CardGridSkeletonProps {
  cards?: number
  className?: string
}

/** Skeleton grid used by dashboards while KPI cards load. */
export function CardGridSkeleton({
  cards = 6,
  className,
}: CardGridSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading summary"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6",
        className
      )}
    >
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card"
        >
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="size-11 rounded-full" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="mt-4 h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-28" />
          <Skeleton className="mt-4 h-8 w-full" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  className?: string
  compact?: boolean
}

export function ErrorState({
  title = "We couldn’t load this data",
  message,
  onRetry,
  className,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-[#f3c4c2] bg-[#fff8f7] px-5 text-center",
        compact ? "py-7" : "py-12",
        className
      )}
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-[#fdeceb] text-admin-danger">
        <AlertTriangle aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 font-display text-lg font-semibold text-admin-ink">
        {title}
      </p>
      <p className="mt-1 max-w-md text-sm leading-relaxed text-admin-muted">
        {message}
      </p>
      {onRetry ? (
        <AdminButton
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={onRetry}
        >
          <RefreshCw aria-hidden="true" className="size-3.5" />
          Try again
        </AdminButton>
      ) : null}
    </div>
  )
}

export interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-admin-line bg-admin-cream/35 px-5 text-center",
        compact ? "py-8" : "py-12",
        className
      )}
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-admin-ink">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-admin-muted sm:text-sm">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export interface PermissionDeniedProps {
  title?: string
  message?: string
}

/** Shown if an admin-only surface is opened without sufficient permission. */
export function PermissionDenied({
  title = "Administrator access required",
  message = "This area is restricted to CaterPro administrators.",
}: PermissionDeniedProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-admin-line bg-admin-ivory px-5 py-14 text-center shadow-admin-card">
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-admin-orange-soft text-admin-orange">
        <LockKeyhole aria-hidden="true" className="size-5" />
      </span>
      <p className="mt-3 font-display text-xl font-semibold text-admin-ink">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-sm text-admin-muted">{message}</p>
    </div>
  )
}
