"use client"

import { LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"

export interface LoadingSpinnerProps {
  className?: string
  label?: string
  size?: "sm" | "md" | "lg"
}

const SIZE_CLASSES = {
  sm: "size-4",
  md: "size-5",
  lg: "size-8",
} as const

export function LoadingSpinner({
  className,
  label,
  size = "md",
}: LoadingSpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn("inline-flex items-center gap-2", className)}
    >
      <LoaderCircle
        aria-hidden="true"
        className={cn(
          "animate-spin motion-reduce:animate-none",
          SIZE_CLASSES[size]
        )}
      />
      {label ? <span className="text-sm">{label}</span> : null}
      {!label ? <span className="sr-only">Loading</span> : null}
    </span>
  )
}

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
      className={cn(
        "animate-pulse rounded-md bg-brand-border/75 motion-reduce:animate-none",
        className
      )}
    />
  )
}

export function CardGridSkeleton({
  cards = 6,
  className,
}: {
  cards?: number
  className?: string
}) {
  return (
    <div
      role="status"
      aria-label="Loading summary"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
        className
      )}
    >
      {Array.from({ length: cards }).map((_, index) => (
        <div
          key={index}
          className="min-h-32 rounded-2xl border border-brand-border/70 bg-white p-5"
        >
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="mt-4 h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-28" />
        </div>
      ))}
    </div>
  )
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number
  columns?: number
}) {
  return (
    <div
      role="status"
      aria-label="Loading table"
      className="overflow-hidden rounded-2xl border border-brand-border/70 bg-white"
    >
      <div
        className="hidden grid-cols-5 gap-4 border-b border-brand-border/70 px-5 py-4 sm:grid"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-2/3" />
        ))}
      </div>
      <div className="divide-y divide-brand-border/60">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid grid-cols-2 gap-3 px-5 py-4 sm:grid-cols-5"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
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
    </div>
  )
}
