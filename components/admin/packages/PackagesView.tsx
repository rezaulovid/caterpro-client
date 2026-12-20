"use client"

import { useState } from "react"
import Link from "next/link"
import { Info, Package, RefreshCw, X } from "lucide-react"

import {
  ADMIN_PAGE_SIZE,
  PACKAGE_STATUS_OPTIONS,
  adminRoutes,
} from "@/constants/admin"
import { useAdminQuery, useDebouncedValue } from "@/hooks/use-admin-api"
import { buildQueryString, getErrorMessage } from "@/lib/admin-api"
import { getPackageStatusLabel } from "@/lib/admin-format"
import {
  deletePackage,
  setPackageVisibility,
} from "@/services/admin/admin.service"
import type {
  AdminCategory,
  AdminListEnvelope,
  AdminManager,
  AdminPackage,
  PackageStatus,
} from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { ConfirmDialog } from "../ui/ConfirmDialog"
import { FilterField, FilterToolbar, InfoNotice } from "../ui/FilterBar"
import { Select } from "../ui/Field"
import { PageHeader } from "../ui/PageHeader"
import { Pagination } from "../ui/Pagination"
import { SearchInput } from "../ui/SearchInput"
import { EmptyState, ErrorState, TableSkeleton } from "../ui/States"
import { TableShell } from "../ui/Table"
import { useToast } from "../ui/Toast"
import { PackageDetailDialog } from "./PackageDetailDialog"
import { PackageFormDialog } from "./PackageFormDialog"
import { PackageTable } from "./PackageTable"

type CategoryFilter = "all" | string
type ManagerFilter = "all" | string
type VisibilityFilter = "all" | "visible" | "hidden"
type StatusFilter = "all" | PackageStatus
type SortOption = "newest" | "name" | "price-asc" | "price-desc"

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "name", label: "Name A–Z" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
]

export interface PackagesViewProps {
  /** Highlights the explanatory notice when arriving from the Add Package shortcut. */
  highlightNew?: boolean
}

/**
 * Package moderation (`/dashboard/admin/packages`): every package including
 * hidden and archived ones, with visibility toggling, editing and deletion.
 */
export function PackagesView({ highlightNew = false }: PackagesViewProps) {
  const { toast } = useToast()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [managerId, setManagerId] = useState<ManagerFilter>("all")
  const [visibility, setVisibility] = useState<VisibilityFilter>("all")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [sort, setSort] = useState<SortOption>("newest")
  const [page, setPage] = useState(1)

  const [noticeVisible, setNoticeVisible] = useState(true)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [editTarget, setEditTarget] = useState<AdminPackage | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AdminPackage | null>(null)
  const [deletePending, setDeletePending] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const categoriesQuery = useAdminQuery<AdminCategory[]>("/categories")
  const categories = categoriesQuery.data ?? []

  const managersQuery = useAdminQuery<AdminListEnvelope<AdminManager>>(
    "/managers?page=1&limit=50",
    { raw: true }
  )
  const managers = managersQuery.data?.data ?? []

  const query = buildQueryString({
    page,
    limit: ADMIN_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    category: category === "all" ? undefined : category,
    managerId: managerId === "all" ? undefined : managerId,
    visibility: visibility === "all" ? undefined : visibility,
    status: status === "all" ? undefined : status,
    sort,
    includeHidden: true,
  })
  const { data, error, isLoading, refresh } = useAdminQuery<
    AdminListEnvelope<AdminPackage>
  >(`/packages${query}`, { raw: true })

  const packages = data?.data ?? []
  const pagination = data?.pagination ?? {
    page,
    limit: ADMIN_PAGE_SIZE,
    total: packages.length,
    totalPages: 1,
  }
  const hasFilters =
    search.trim() !== "" ||
    category !== "all" ||
    managerId !== "all" ||
    visibility !== "all" ||
    status !== "all" ||
    sort !== "newest"

  function clearFilters() {
    setSearch("")
    setCategory("all")
    setManagerId("all")
    setVisibility("all")
    setStatus("all")
    setSort("newest")
    setPage(1)
  }

  async function handleToggleVisibility(pkg: AdminPackage) {
    if (togglingId) return
    const nextVisible = !pkg.isVisible
    setTogglingId(pkg.id)
    try {
      await setPackageVisibility(pkg.id, nextVisible)
      toast({
        title: nextVisible ? "Package visible" : "Package hidden",
        description: nextVisible
          ? pkg.status === "published"
            ? `${pkg.name} is visible to customers again.`
            : `${pkg.name} is marked visible. It will appear to customers once its status is Published.`
          : `${pkg.name} is hidden from customers. Existing bookings are unchanged.`,
        variant: "success",
      })
      refresh()
    } catch (caught) {
      toast({
        title: "Visibility couldn’t be changed",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setTogglingId(null)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || deletePending) return
    const target = deleteTarget
    setDeletePending(true)
    try {
      const result = await deletePackage(target.id)
      toast({
        title: result.archived ? "Package archived" : "Package deleted",
        description:
          result.message ||
          (result.archived
            ? `${target.name} has existing bookings, so it was archived and hidden instead of removed.`
            : `${target.name} was permanently removed.`),
        variant: "success",
      })
      setDeleteTarget(null)
      if (packages.length === 1 && page > 1) {
        setPage((current) => Math.max(1, current - 1))
      } else {
        refresh()
      }
    } catch (caught) {
      toast({
        title: "Package couldn’t be deleted",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setDeletePending(false)
    }
  }

  function handleSaved(updated: AdminPackage) {
    toast({
      title: "Package updated",
      description: `${updated.name} has been saved.`,
      variant: "success",
    })
    setEditTarget(null)
    refresh()
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Menu"
        title="Catering Packages"
        description="Review, moderate and edit every package on CaterPro — including hidden, draft and archived ones — and control what customers can see."
        actions={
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
        }
      />

      {noticeVisible ? (
        <InfoNotice
          tone="forest"
          icon={<Info aria-hidden="true" className="size-4" />}
          className={highlightNew ? "ring-2 ring-admin-orange/35" : undefined}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="text-[13px] font-semibold">
                {highlightNew
                  ? "Adding a package"
                  : "About the package catalogue"}
              </p>
              <p className="text-[12.5px] leading-relaxed">
                Catering packages are created and maintained by approved
                catering managers from their own dashboard. As an administrator
                you can review, edit, hide, feature, archive or delete any
                package here, but packages can’t be created from this page. To
                get a new package listed, ask one of your{" "}
                <Link
                  href={adminRoutes.managers}
                  className="font-semibold underline underline-offset-2"
                >
                  catering managers
                </Link>{" "}
                to publish it.
              </p>
            </div>
            <button
              type="button"
              aria-label="Dismiss package notice"
              title="Dismiss"
              onClick={() => setNoticeVisible(false)}
              className="-mt-1 -mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-current transition-colors hover:bg-admin-forest/10 focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </InfoNotice>
      ) : null}

      <FilterToolbar>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Search" className="sm:col-span-2">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Search packages by name or description…"
              ariaLabel="Search catering packages"
            />
          </FilterField>

          <FilterField label="Category">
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
                  {item.isActive ? "" : " (inactive)"}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Manager">
            <Select
              aria-label="Filter by catering manager"
              value={managerId}
              onChange={(event) => {
                setManagerId(event.target.value)
                setPage(1)
              }}
            >
              <option value="all">All managers</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.name}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Visibility">
            <Select
              aria-label="Filter by visibility"
              value={visibility}
              onChange={(event) => {
                setVisibility(event.target.value as VisibilityFilter)
                setPage(1)
              }}
            >
              <option value="all">Any visibility</option>
              <option value="visible">Visible to customers</option>
              <option value="hidden">Hidden from customers</option>
            </Select>
          </FilterField>

          <FilterField label="Status">
            <Select
              aria-label="Filter by package status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter)
                setPage(1)
              }}
            >
              <option value="all">All statuses</option>
              {PACKAGE_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {getPackageStatusLabel(option)}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Sort by">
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

        {hasFilters ? (
          <div className="mt-3 flex justify-end">
            <AdminButton variant="ghost" size="sm" onClick={clearFilters}>
              <X aria-hidden="true" className="size-3.5" />
              Clear filters
            </AdminButton>
          </div>
        ) : null}
      </FilterToolbar>

      {isLoading && !data ? (
        <TableSkeleton rows={6} columns={7} />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load catering packages"
          message={error}
          onRetry={refresh}
        />
      ) : data && packages.length === 0 ? (
        <div
          className={
            hasFilters
              ? "rounded-2xl border border-dashed border-admin-line bg-admin-cream/35"
              : undefined
          }
        >
          <EmptyState
            icon={Package}
            title={
              hasFilters
                ? "No packages match your filters"
                : "No catering packages yet"
            }
            description={
              hasFilters
                ? "Try a different search term or widen the category, manager, visibility and status filters."
                : "Packages appear here once approved catering managers add them from their dashboard."
            }
            action={
              hasFilters ? (
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </AdminButton>
              ) : undefined
            }
            compact={hasFilters}
          />
        </div>
      ) : data ? (
        <div aria-busy={isLoading}>
          <TableShell
            footer={
              pagination.totalPages > 1 ? (
                <Pagination
                  pagination={pagination}
                  onPageChange={setPage}
                  disabled={isLoading}
                  className="pt-0"
                />
              ) : undefined
            }
          >
            <PackageTable
              packages={packages}
              onView={(pkg) => setDetailId(pkg.id)}
              onEdit={(pkg) => setEditTarget(pkg)}
              onToggleVisibility={(pkg) => void handleToggleVisibility(pkg)}
              togglingId={togglingId}
            />
          </TableShell>
        </div>
      ) : null}

      <PackageDetailDialog
        packageId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
        onEdit={(pkg) => {
          setDetailId(null)
          setEditTarget(pkg)
        }}
        onDelete={(pkg) => {
          setDetailId(null)
          setDeleteTarget(pkg)
        }}
        onToggleVisibility={(pkg) => {
          setDetailId(null)
          void handleToggleVisibility(pkg)
        }}
      />

      {editTarget ? (
        <PackageFormDialog
          key={editTarget.id}
          pkg={editTarget}
          categories={categories}
          onOpenChange={(open) => {
            if (!open) setEditTarget(null)
          }}
          onSaved={handleSaved}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletePending) setDeleteTarget(null)
        }}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : ""}
        description="Packages without any booking history are permanently removed. Packages that already have bookings are archived and hidden instead, so booking and payment history stays intact. This can’t be undone."
        confirmLabel="Delete package"
        tone="danger"
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  )
}
