"use client"

import { useState } from "react"
import { AlertTriangle, Plus, RefreshCw, Tags, X } from "lucide-react"

import { useAdminQuery } from "@/hooks/use-admin-api"
import { getErrorMessage } from "@/lib/admin-api"
import { formatNumber } from "@/lib/admin-format"
import { deleteCategory } from "@/services/admin/admin.service"
import type { AdminCategory } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { ConfirmDialog } from "../ui/ConfirmDialog"
import { FilterField, FilterToolbar } from "../ui/FilterBar"
import { Select } from "../ui/Field"
import { Modal } from "../ui/Modal"
import { PageHeader } from "../ui/PageHeader"
import { SearchInput } from "../ui/SearchInput"
import { EmptyState, ErrorState, Skeleton } from "../ui/States"
import { useToast } from "../ui/Toast"
import { CategoriesSummary } from "./CategoriesSummary"
import { CategoryCard } from "./CategoryCard"
import { CategoryFormDialog } from "./CategoryFormDialog"

type StatusFilter = "all" | "active" | "inactive"

function getPackageCount(category: AdminCategory): number {
  return category.totalPackageCount ?? category.packageCount ?? 0
}

function CategoriesSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6" aria-busy="true">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-[380px] rounded-2xl" />
        ))}
      </div>
      <span className="sr-only">Loading categories…</span>
    </div>
  )
}

export interface CategoriesViewProps {
  /** Opens the create dialog immediately when arriving with `?new=1`. */
  openNew?: boolean
}

/**
 * Category management (`/dashboard/admin/categories`): create, edit, activate
 * and safely delete the occasion categories that packages belong to.
 */
export function CategoriesView({ openNew = false }: CategoriesViewProps) {
  const { toast } = useToast()
  const { data, error, isLoading, refresh } =
    useAdminQuery<AdminCategory[]>("/categories")

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")

  const [formOpen, setFormOpen] = useState(openNew)
  const [editing, setEditing] = useState<AdminCategory | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null)
  const [blockedTarget, setBlockedTarget] = useState<AdminCategory | null>(null)
  const [deletePending, setDeletePending] = useState(false)

  const categories = data ?? []
  const term = search.trim().toLowerCase()
  const filtered = categories.filter((category) => {
    if (status === "active" && !category.isActive) return false
    if (status === "inactive" && category.isActive) return false
    if (!term) return true
    return (
      category.name.toLowerCase().includes(term) ||
      category.slug.toLowerCase().includes(term) ||
      category.description.toLowerCase().includes(term)
    )
  })
  const hasFilters = term !== "" || status !== "all"
  const hasAnyCategories = categories.length > 0

  function clearFilters() {
    setSearch("")
    setStatus("all")
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(category: AdminCategory) {
    setEditing(category)
    setFormOpen(true)
  }

  function requestDelete(category: AdminCategory) {
    if (getPackageCount(category) > 0) {
      setBlockedTarget(category)
    } else {
      setDeleteTarget(category)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deletePending) return
    const target = deleteTarget
    setDeletePending(true)
    try {
      await deleteCategory(target.id)
      toast({
        title: "Category deleted",
        description: `${target.name} was removed permanently.`,
        variant: "success",
      })
      setDeleteTarget(null)
      refresh()
    } catch (caught) {
      toast({
        title: "Category couldn’t be deleted",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setDeletePending(false)
    }
  }

  function handleSaved(saved: AdminCategory, mode: "created" | "updated") {
    toast({
      title: mode === "created" ? "Category created" : "Category updated",
      description:
        mode === "created"
          ? `${saved.name} is now available for catering packages.`
          : `${saved.name} has been saved.`,
      variant: "success",
    })
    setFormOpen(false)
    refresh()
  }

  const blockedCount = blockedTarget ? getPackageCount(blockedTarget) : 0

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Catering Categories"
        description="Organise the occasions customers browse — from weddings and birthdays to corporate events. Categories group packages and power the public filters."
        actions={
          <>
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={refresh}
              disabled={isLoading}
            >
              <RefreshCw
                aria-hidden="true"
                className={isLoading ? "size-4 animate-spin" : "size-4"}
              />
              Refresh
            </AdminButton>
            <AdminButton size="sm" onClick={openCreate}>
              <Plus aria-hidden="true" className="size-4" />
              Add category
            </AdminButton>
          </>
        }
      />

      {isLoading && !data ? (
        <CategoriesSkeleton />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load categories"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div className="space-y-5 sm:space-y-6" aria-busy={isLoading}>
          <CategoriesSummary categories={categories} />

          <FilterToolbar>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <FilterField label="Search" className="xl:col-span-2">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search categories by name, slug or description…"
                  ariaLabel="Search categories"
                />
              </FilterField>
              <FilterField label="Status">
                <Select
                  aria-label="Filter by category status"
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as StatusFilter)
                  }
                >
                  <option value="all">All categories</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </Select>
              </FilterField>
            </div>
            {hasFilters ? (
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-admin-muted">
                  Showing{" "}
                  <span className="font-semibold tabular-nums text-admin-ink">
                    {formatNumber(filtered.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold tabular-nums text-admin-ink">
                    {formatNumber(categories.length)}
                  </span>{" "}
                  {categories.length === 1 ? "category" : "categories"}
                </p>
                <AdminButton variant="ghost" size="sm" onClick={clearFilters}>
                  <X aria-hidden="true" className="size-3.5" />
                  Clear filters
                </AdminButton>
              </div>
            ) : null}
          </FilterToolbar>

          {!hasAnyCategories ? (
            <EmptyState
              icon={Tags}
              title="No categories yet"
              description="Create your first occasion category so catering managers can organise their packages and customers can browse by occasion."
              action={
                <AdminButton size="sm" onClick={openCreate}>
                  <Plus aria-hidden="true" className="size-4" />
                  Add category
                </AdminButton>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No categories match your filters"
              description="Try a different search term or switch the status filter back to all categories."
              action={
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </AdminButton>
              }
              compact
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onEdit={openEdit}
                  onDelete={requestDelete}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {formOpen ? (
        <CategoryFormDialog
          key={editing?.id ?? "new"}
          category={editing}
          onOpenChange={(open) => {
            if (!open) setFormOpen(false)
          }}
          onSaved={handleSaved}
        />
      ) : null}

      <Modal
        open={blockedTarget !== null}
        onOpenChange={(open) => {
          if (!open) setBlockedTarget(null)
        }}
        title="Category can’t be deleted"
        description={
          blockedTarget
            ? `${blockedTarget.name} is still referenced by existing packages.`
            : undefined
        }
        size="sm"
        footer={
          <AdminButton onClick={() => setBlockedTarget(null)}>Got it</AdminButton>
        }
      >
        {blockedTarget ? (
          <div className="space-y-3 text-[13px] leading-relaxed text-admin-muted">
            <div className="flex items-start gap-3 rounded-2xl border border-[#f2d7a4] bg-[#fdf7ea] p-4 text-[#8a5a14]">
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
              />
              <p>
                <span className="font-semibold text-admin-ink">
                  {blockedTarget.name}
                </span>{" "}
                is used by {formatNumber(blockedCount)}{" "}
                {blockedCount === 1 ? "package" : "packages"}, including draft,
                hidden or archived ones. Deleting the category would leave those
                packages without an occasion, so CaterPro blocks it.
              </p>
            </div>
            <p>
              To retire this category, edit it and turn off{" "}
              <span className="font-semibold text-admin-ink">
                Active category
              </span>
              . Inactive categories are hidden from public filters while their
              packages keep working.
            </p>
            <p>
              Categories can only be deleted once no packages reference them, so
              reassign any packages that still need a home first.
            </p>
          </div>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletePending) setDeleteTarget(null)
        }}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : ""}
        description={
          deleteTarget
            ? `“${deleteTarget.name}” isn’t used by any packages, so it can be removed permanently. This can’t be undone.`
            : ""
        }
        confirmLabel="Delete category"
        tone="danger"
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
