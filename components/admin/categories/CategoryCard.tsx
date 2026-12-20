"use client"

import { Pencil, Tag, Trash2 } from "lucide-react"

import { formatDate, formatNumber } from "@/lib/admin-format"
import type { AdminCategory } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import { Thumbnail } from "../ui/Thumbnail"

export interface CategoryCardProps {
  category: AdminCategory
  onEdit: (category: AdminCategory) => void
  onDelete: (category: AdminCategory) => void
}

/** Occasion category card with cover, package counts and management actions. */
export function CategoryCard({
  category,
  onEdit,
  onDelete,
}: CategoryCardProps) {
  const totalPackages = category.totalPackageCount ?? category.packageCount ?? 0
  const publicPackages = category.packageCount ?? 0

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card transition-[border-color,box-shadow] duration-200 hover:border-admin-forest/20">
      <div className="relative">
        <Thumbnail
          src={category.image}
          alt={category.name}
          className="h-36 w-full rounded-none ring-0"
          iconClassName="size-7"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          {category.icon ? (
            <span className="inline-flex max-w-[60%] items-center gap-1.5 rounded-full bg-admin-ivory/95 px-2.5 py-1 text-[11px] font-semibold text-admin-forest shadow-sm ring-1 ring-admin-line backdrop-blur">
              <Tag aria-hidden="true" className="size-3 shrink-0" />
              <span className="truncate">{category.icon}</span>
            </span>
          ) : (
            <span aria-hidden="true" />
          )}
          <StatusBadge tone={category.isActive ? "success" : "neutral"} dot>
            {category.isActive ? "Active" : "Inactive"}
          </StatusBadge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg leading-snug font-semibold text-admin-ink">
          {category.name}
        </h3>
        <p className="mt-0.5 truncate font-mono text-[11px] text-admin-muted">
          /{category.slug}
        </p>
        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-admin-muted">
          {category.description}
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-admin-line/80 bg-admin-cream/30 px-3 py-2.5">
          <div className="min-w-0">
            <dt className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Packages
            </dt>
            <dd className="mt-0.5 text-[13px] font-semibold tabular-nums text-admin-ink">
              {formatNumber(totalPackages)}
              <span className="ml-1 text-[11px] font-medium text-admin-muted">
                total
              </span>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Public listings
            </dt>
            <dd className="mt-0.5 text-[13px] font-semibold tabular-nums text-admin-ink">
              {formatNumber(publicPackages)}
              <span className="ml-1 text-[11px] font-medium text-admin-muted">
                live
              </span>
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-[11px] text-admin-muted">
          Created {formatDate(category.createdAt)}
        </p>

        <div className="mt-auto flex items-center gap-2 border-t border-admin-line pt-3.5">
          <AdminButton
            variant="secondary"
            size="sm"
            className="flex-1"
            aria-label={`Edit ${category.name}`}
            onClick={() => onEdit(category)}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            Edit
          </AdminButton>
          <AdminButton
            variant="danger-soft"
            size="sm"
            className="flex-1"
            aria-label={`Delete ${category.name}`}
            onClick={() => onDelete(category)}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            Delete
          </AdminButton>
        </div>
      </div>
    </article>
  )
}
