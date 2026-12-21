"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Eye,
  FilterX,
  Info,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
  Trash2,
} from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog"
import { Select } from "@/components/admin/ui/Field"
import { FilterField, FilterToolbar, InfoNotice } from "@/components/admin/ui/FilterBar"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { Pagination } from "@/components/admin/ui/Pagination"
import { SearchInput } from "@/components/admin/ui/SearchInput"
import { EmptyState, ErrorState, TableSkeleton } from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  TableShell,
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "@/components/admin/ui/Table"
import { Thumbnail } from "@/components/admin/ui/Thumbnail"
import { useToast } from "@/components/admin/ui/Toast"
import { MANAGER_PAGE_SIZE, managerRoutes } from "@/constants/manager"
import {
  useDebouncedValue,
  useManagerQuery,
} from "@/hooks/use-manager-api"
import {
  formatDate,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildQueryString, getErrorMessage } from "@/lib/manager-api"
import { cn } from "@/lib/utils"
import { deleteManagerPackage } from "@/services/manager/manager.service"
import type {
  AdminCategory,
  AdminPackage,
  Pagination as PaginationMeta,
} from "@/types/admin"

import { PackageDetailDialog } from "./PackageDetailDialog"
import { PackageFormDialog } from "./PackageFormDialog"

interface PackageListEnvelope {
  data: AdminPackage[]
  pagination?: PaginationMeta
}

type CategoryFilter = "all" | string
type AvailabilityFilter = "all" | "visible" | "hidden" | "archived"
type SortOption = "newest" | "name" | "price-asc" | "price-desc"

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name (A–Z)" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
]

export interface ManagerPackagesViewProps {
  /** True when arriving from the overview "Add New Package" quick action. */
  highlightNew?: boolean
}

function AvailabilityCell({ pkg }: { pkg: AdminPackage }) {
  if (pkg.status === "archived") {
    return (
      <div className="space-y-1">
        <StatusBadge tone="neutral" dot>
          Archived
        </StatusBadge>
        <p className="text-[10.5px] text-admin-muted">Hidden · read-only</p>
      </div>
    )
  }
  return (
    <div className="space-y-1">
      {pkg.isVisible ? (
        <StatusBadge tone="success" dot>
          Available
        </StatusBadge>
      ) : (
        <StatusBadge tone="warning" dot>
          Hidden
        </StatusBadge>
      )}
      {pkg.featured ? (
        <p className="text-[10.5px] text-admin-muted">Featured by admin</p>
      ) : null}
    </div>
  )
}

/**
 * `/dashboard/manager/packages` — the manager's own package catalogue with
 * create/edit (embedded menu items), detail preview, visibility and delete
 * (archives packages with booking history). All operations are ownership
 * checked again by the Express API.
 */
export function ManagerPackagesView({
  highlightNew = false,
}: ManagerPackagesViewProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350)
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [availability, setAvailability] =
    useState<AvailabilityFilter>("all")
  const [sort, setSort] = useState<SortOption>("newest")
  const [page, setPage] = useState(1)

  const [formOpen, setFormOpen] = useState(highlightNew)
  const [editPkg, setEditPkg] = useState<AdminPackage | null>(null)
  const [viewPkg, setViewPkg] = useState<AdminPackage | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminPackage | null>(null)
  const [deleting, setDeleting] = useState(false)

  const listPath = `/manager/packages${buildQueryString({
    page,
    limit: MANAGER_PAGE_SIZE,
    search: debouncedSearch || undefined,
    category: category === "all" ? undefined : category,
    visibility:
      availability === "visible" || availability === "hidden"
        ? availability
        : undefined,
    status: availability === "archived" ? "archived" : undefined,
    sort,
  })}`
  const listQuery = useManagerQuery<PackageListEnvelope>(listPath, {
    raw: true,
  })
  const categoriesQuery = useManagerQuery<AdminCategory[]>("/categories")

  const packages = listQuery.data?.data ?? []
  const pagination: PaginationMeta = listQuery.data?.pagination ?? {
    page,
    limit: MANAGER_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  }
  const categories = categoriesQuery.data ?? []

  const openCreate = () => {
    setEditPkg(null)
    setFormOpen(true)
  }

  const openEdit = (pkg: AdminPackage) => {
    setViewPkg(null)
    setEditPkg(pkg)
    setFormOpen(true)
  }

  const clearNewFlag = () => {
    if (highlightNew) {
      router.replace(managerRoutes.packages, { scroll: false })
    }
  }

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open)
    if (!open) {
      setEditPkg(null)
      clearNewFlag()
    }
  }

  const handleSaved = (saved: AdminPackage, mode: "create" | "edit") => {
    toast({
      title: mode === "create" ? "Package created" : "Package updated",
      description:
        mode === "create"
          ? `“${saved.name}” is now in your package list.`
          : `“${saved.name}” has been saved.`,
      variant: "success",
    })
    if (mode === "create" && page !== 1) {
      setPage(1)
    } else {
      listQuery.refresh()
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return
    setDeleting(true)
    try {
      const result = await deleteManagerPackage(deleteTarget.id)
      toast({
        title: result.archived ? "Package archived" : "Package deleted",
        description: result.message,
        variant: result.archived ? "info" : "success",
      })
      setDeleteTarget(null)
      if (page > 1 && packages.length === 1) {
        setPage((current) => Math.max(1, current - 1))
      } else {
        listQuery.refresh()
      }
    } catch (error) {
      toast({
        title: "Couldn’t delete the package",
        description: getErrorMessage(error),
        variant: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  const hasSearch = debouncedSearch.length > 0
  const hasFilters =
    hasSearch || category !== "all" || availability !== "all" || sort !== "newest"

  const clearFilters = () => {
    setSearchInput("")
    setCategory("all")
    setAvailability("all")
    setSort("newest")
    setPage(1)
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="My Packages"
        title="Catering Packages"
        description="Create, edit, hide or remove the catering packages customers can book from your business."
        actions={
          <>
            <AdminButton
              variant="secondary"
              onClick={listQuery.refresh}
              loading={listQuery.isLoading && !!listQuery.data}
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Refresh
            </AdminButton>
            <AdminButton variant="orange" onClick={openCreate}>
              <Plus aria-hidden="true" className="size-4" />
              Add New Package
            </AdminButton>
          </>
        }
      />

      {categoriesQuery.error && !categoriesQuery.data ? (
        <InfoNotice
          tone="warning"
          icon={<Info aria-hidden="true" className="size-4" />}
        >
          Categories could not be loaded ({categoriesQuery.error}). You can still
          browse your packages, but adding or editing needs an active category.{" "}
          <button
            type="button"
            onClick={categoriesQuery.refresh}
            className="font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </InfoNotice>
      ) : null}

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <FilterField label="Search" className="sm:col-span-2 lg:col-span-4">
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value)
                setPage(1)
              }}
              placeholder="Search by package name or category…"
              ariaLabel="Search your packages"
            />
          </FilterField>
          <FilterField label="Category" className="lg:col-span-3">
            <Select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Availability" className="lg:col-span-3">
            <Select
              aria-label="Filter by availability"
              value={availability}
              onChange={(event) => {
                setAvailability(event.target.value as AvailabilityFilter)
                setPage(1)
              }}
            >
              <option value="all">All packages</option>
              <option value="visible">Visible to customers</option>
              <option value="hidden">Hidden from customers</option>
              <option value="archived">Archived</option>
            </Select>
          </FilterField>
          <FilterField label="Sort by" className="lg:col-span-2">
            <Select
              aria-label="Sort packages"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SortOption)
                setPage(1)
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-admin-muted">
            <span className="font-semibold text-admin-ink">
              {formatNumber(pagination.total)}
            </span>{" "}
            package{pagination.total === 1 ? "" : "s"}
            {hasFilters ? " matching your filters" : " in your catalogue"}
          </p>
          {hasFilters ? (
            <AdminButton variant="ghost" size="sm" onClick={clearFilters}>
              <FilterX aria-hidden="true" className="size-3.5" />
              Clear filters
            </AdminButton>
          ) : null}
        </div>
      </FilterToolbar>

      {listQuery.isLoading && !listQuery.data ? (
        <TableSkeleton rows={6} columns={6} />
      ) : listQuery.error && !listQuery.data ? (
        <ErrorState
          title="We couldn’t load your packages"
          message={listQuery.error}
          onRetry={listQuery.refresh}
        />
      ) : packages.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No packages match your filters"
            description="Try a different search term, category or availability filter."
            action={
              <AdminButton
                variant="secondary"
                size="sm"
                onClick={clearFilters}
              >
                Clear filters
              </AdminButton>
            }
          />
        ) : (
          <EmptyState
            icon={Package}
            title="No packages yet"
            description="Add your first catering package with pricing, minimum guests and the menu items included."
            action={
              <AdminButton variant="orange" onClick={openCreate}>
                <Plus aria-hidden="true" className="size-4" />
                Add New Package
              </AdminButton>
            }
          />
        )
      ) : (
        <TableShell
          footer={
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={listQuery.isLoading}
            />
          }
        >
          <table className={cn(tableClasses, "min-w-[1020px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Package</th>
                <th className={thClasses}>Category</th>
                <th className={cn(thClasses, "text-right")}>Price / Person</th>
                <th className={cn(thClasses, "text-right")}>Min Guests</th>
                <th className={cn(thClasses, "text-center")}>Menu Items</th>
                <th className={thClasses}>Availability</th>
                <th className={cn(thClasses, "text-right")}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => {
                const archived = pkg.status === "archived"
                return (
                  <tr key={pkg.id} className={trClasses}>
                    <td className={tdClasses}>
                      <div className="flex items-center gap-3">
                        <Thumbnail
                          src={pkg.image}
                          alt={pkg.name}
                          className="size-12 rounded-xl"
                        />
                        <div className="min-w-0">
                          <p
                            className="max-w-[230px] truncate text-[13px] font-semibold text-admin-ink"
                            title={pkg.name}
                          >
                            {pkg.name}
                          </p>
                          <p
                            className="mt-0.5 max-w-[230px] truncate text-[11px] text-admin-muted"
                            title={pkg.description}
                          >
                            {pkg.description}
                          </p>
                          <p className="mt-0.5 text-[10.5px] text-admin-muted">
                            Updated {formatDate(pkg.updatedAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={tdClasses}>
                      <StatusBadge tone="forest">{pkg.category}</StatusBadge>
                    </td>
                    <td
                      className={cn(
                        tdClasses,
                        "text-right font-semibold whitespace-nowrap tabular-nums"
                      )}
                    >
                      {formatTaka(pkg.pricePerPerson)}
                    </td>
                    <td
                      className={cn(
                        tdClasses,
                        "text-right whitespace-nowrap tabular-nums"
                      )}
                    >
                      {formatNumber(pkg.minimumGuests)}
                    </td>
                    <td className={cn(tdClasses, "text-center tabular-nums")}>
                      <span className="inline-flex min-w-7 items-center justify-center rounded-full bg-admin-cream px-2 py-0.5 text-[11.5px] font-semibold text-admin-ink">
                        {formatNumber(pkg.menuItems.length)}
                      </span>
                    </td>
                    <td className={tdClasses}>
                      <AvailabilityCell pkg={pkg} />
                    </td>
                    <td className={tdClasses}>
                      <div className="flex items-center justify-end gap-1.5">
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          aria-label={`View ${pkg.name}`}
                          onClick={() => setViewPkg(pkg)}
                        >
                          <Eye aria-hidden="true" className="size-3.5" />
                          View
                        </AdminButton>
                        <AdminButton
                          variant="secondary"
                          size="sm"
                          aria-label={`Edit ${pkg.name}`}
                          disabled={archived}
                          title={
                            archived
                              ? "Archived packages are read-only"
                              : "Edit package"
                          }
                          onClick={() => openEdit(pkg)}
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                          Edit
                        </AdminButton>
                        <AdminButton
                          variant="danger-soft"
                          size="sm"
                          aria-label={`Delete ${pkg.name}`}
                          disabled={archived}
                          title={
                            archived
                              ? "Archived packages are kept for booking history"
                              : "Delete package"
                          }
                          onClick={() => setDeleteTarget(pkg)}
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                          Delete
                        </AdminButton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </TableShell>
      )}

      <PackageDetailDialog
        pkg={viewPkg}
        onOpenChange={(open) => {
          if (!open) setViewPkg(null)
        }}
        onEdit={openEdit}
      />

      <PackageFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        pkg={editPkg}
        categories={categories}
        onSaved={handleSaved}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
        title="Delete this package?"
        description={
          deleteTarget
            ? `“${deleteTarget.name}” will be checked for bookings. Packages without bookings are deleted permanently; packages with booking history are archived and hidden so existing bookings stay intact. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Package"
        cancelLabel="Keep Package"
        tone="danger"
        pending={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
