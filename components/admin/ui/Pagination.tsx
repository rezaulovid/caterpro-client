"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import type { Pagination as PaginationMeta } from "@/types/admin"
import { cn } from "@/lib/utils"

export interface PaginationProps {
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  disabled?: boolean
  className?: string
}

type PageToken = number | "ellipsis-left" | "ellipsis-right"

function getPageTokens(current: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-right", totalPages]
  }

  if (current >= totalPages - 3) {
    return [
      1,
      "ellipsis-left",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [
    1,
    "ellipsis-left",
    current - 1,
    current,
    current + 1,
    "ellipsis-right",
    totalPages,
  ]
}

/** Backend-driven pagination with result summary and accessible controls. */
export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
  className,
}: PaginationProps) {
  const { page, limit, total, totalPages } = pagination
  if (total === 0 || totalPages <= 1) return null

  const safeTotalPages = Math.max(totalPages, 1)
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)
  const tokens = getPageTokens(page, safeTotalPages)

  return (
    <div
      className={cn(
        "flex flex-col-reverse items-center justify-between gap-3 pt-4 sm:flex-row",
        className
      )}
    >
      <p className="text-xs text-admin-muted">
        Showing <span className="font-semibold text-admin-ink">{start}</span>–
        <span className="font-semibold text-admin-ink">{end}</span> of{" "}
        <span className="font-semibold text-admin-ink">{total}</span> results
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-admin-line bg-admin-ivory text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink disabled:pointer-events-none disabled:opacity-45"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>

        {tokens.map((token) =>
          typeof token === "number" ? (
            <button
              key={token}
              type="button"
              disabled={disabled}
              aria-label={`Page ${token}`}
              aria-current={token === page ? "page" : undefined}
              onClick={() => {
                if (token !== page) onPageChange(token)
              }}
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60",
                token === page
                  ? "bg-admin-forest text-admin-ivory shadow-[0_8px_18px_-10px_rgba(6,78,59,0.8)]"
                  : "border border-admin-line bg-admin-ivory text-admin-muted hover:bg-admin-cream hover:text-admin-ink"
              )}
            >
              {token}
            </button>
          ) : (
            <span
              key={token}
              aria-hidden="true"
              className="inline-flex size-6 items-center justify-center text-xs text-admin-muted"
            >
              …
            </span>
          )
        )}

        <button
          type="button"
          aria-label="Next page"
          disabled={disabled || page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-admin-line bg-admin-ivory text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink disabled:pointer-events-none disabled:opacity-45"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </nav>
    </div>
  )
}
