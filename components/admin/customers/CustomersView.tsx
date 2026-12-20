"use client"

import { useState } from "react"
import { RefreshCw, UsersRound, X } from "lucide-react"

import { ADMIN_PAGE_SIZE, ROLE_OPTIONS } from "@/constants/admin"
import { useAdminUser } from "../ui/AdminUserContext"
import { useAdminQuery, useDebouncedValue } from "@/hooks/use-admin-api"
import { buildQueryString, getErrorMessage } from "@/lib/admin-api"
import { getRoleLabel } from "@/lib/admin-format"
import { setUserActive } from "@/services/admin/admin.service"
import type {
  AdminListEnvelope,
  AdminRole,
  AdminUser,
} from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { ConfirmDialog } from "../ui/ConfirmDialog"
import { FilterField, FilterToolbar } from "../ui/FilterBar"
import { Select } from "../ui/Field"
import { PageHeader } from "../ui/PageHeader"
import { Pagination } from "../ui/Pagination"
import { SearchInput } from "../ui/SearchInput"
import { EmptyState, ErrorState, TableSkeleton } from "../ui/States"
import { TableShell } from "../ui/Table"
import { useToast } from "../ui/Toast"
import { CustomerDetailDialog } from "./CustomerDetailDialog"
import { CustomerTable } from "./CustomerTable"
import { RoleChangeDialog } from "./RoleChangeDialog"

type RoleFilter = "all" | AdminRole
type StatusFilter = "all" | "active" | "inactive"

/** User directory (`/dashboard/admin/customers`): roles, access and history. */
export function CustomersView() {
  const { toast } = useToast()
  const currentAdmin = useAdminUser()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [role, setRole] = useState<RoleFilter>("all")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [page, setPage] = useState(1)

  const [detailId, setDetailId] = useState<string | null>(null)
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null)
  const [statusTarget, setStatusTarget] = useState<AdminUser | null>(null)
  const [statusPending, setStatusPending] = useState(false)

  const query = buildQueryString({
    page,
    limit: ADMIN_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    role: role === "all" ? undefined : role,
    isActive: status === "all" ? undefined : status === "active",
  })
  const { data, error, isLoading, refresh } = useAdminQuery<
    AdminListEnvelope<AdminUser>
  >(`/customers${query}`, { raw: true })

  const users = data?.data ?? []
  const pagination = data?.pagination ?? {
    page,
    limit: ADMIN_PAGE_SIZE,
    total: users.length,
    totalPages: 1,
  }
  const hasFilters = search.trim() !== "" || role !== "all" || status !== "all"

  function clearFilters() {
    setSearch("")
    setRole("all")
    setStatus("all")
    setPage(1)
  }

  async function confirmStatusChange() {
    if (!statusTarget || statusPending) return
    const target = statusTarget
    const nextActive = !target.isActive
    setStatusPending(true)
    try {
      await setUserActive(target.id, nextActive)
      toast({
        title: nextActive ? "Account activated" : "Account deactivated",
        description: nextActive
          ? `${target.name} can sign in and use CaterPro again.`
          : `${target.name} can no longer sign in. Bookings and payment records are unchanged.`,
        variant: "success",
      })
      setStatusTarget(null)
      refresh()
    } catch (caught) {
      toast({
        title: "Account status couldn’t be changed",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setStatusPending(false)
    }
  }

  const isDeactivating = statusTarget ? statusTarget.isActive : false

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="People"
        title="Customers & Users"
        description="Every CaterPro account — customers, catering managers and administrators. Review profiles, manage roles and control account access."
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

      <FilterToolbar>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Search" className="xl:col-span-2">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Search users by name or email…"
              ariaLabel="Search users by name or email"
            />
          </FilterField>
          <FilterField label="Role">
            <Select
              aria-label="Filter by role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value as RoleFilter)
                setPage(1)
              }}
            >
              <option value="all">All roles</option>
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>
          <FilterField label="Account status">
            <Select
              aria-label="Filter by account status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter)
                setPage(1)
              }}
            >
              <option value="all">All accounts</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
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
        <TableSkeleton rows={6} columns={6} />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load user accounts"
          message={error}
          onRetry={refresh}
        />
      ) : data && users.length === 0 ? (
        <div
          className={
            hasFilters
              ? "rounded-2xl border border-dashed border-admin-line bg-admin-cream/35"
              : undefined
          }
        >
          <EmptyState
            icon={UsersRound}
            title={
              hasFilters ? "No users match your filters" : "No user accounts yet"
            }
            description={
              hasFilters
                ? "Try a different search term or widen the role and account status filters."
                : "Customer accounts appear here as soon as people register on CaterPro."
            }
            action={
              hasFilters ? (
                <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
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
            <CustomerTable
              users={users}
              currentAdminId={currentAdmin.id}
              onView={(user) => setDetailId(user.id)}
            />
          </TableShell>
        </div>
      ) : null}

      <CustomerDetailDialog
        userId={detailId}
        currentAdminId={currentAdmin.id}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
        onChangeRole={(user) => {
          setDetailId(null)
          setRoleTarget(user)
        }}
        onToggleStatus={(user) => {
          setDetailId(null)
          setStatusTarget(user)
        }}
      />

      {roleTarget ? (
        <RoleChangeDialog
          key={roleTarget.id}
          user={roleTarget}
          currentAdminId={currentAdmin.id}
          onOpenChange={(open) => {
            if (!open) setRoleTarget(null)
          }}
          onChanged={refresh}
        />
      ) : null}

      <ConfirmDialog
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open && !statusPending) setStatusTarget(null)
        }}
        title={
          statusTarget
            ? isDeactivating
              ? `Deactivate ${statusTarget.name}?`
              : `Activate ${statusTarget.name}?`
            : ""
        }
        description={
          statusTarget
            ? isDeactivating
              ? `Deactivating ${statusTarget.name} blocks sign-in immediately. Their bookings, packages and payment history stay intact. If this is the last active administrator, CaterPro will block the change.`
              : `Activating restores ${statusTarget.name}’s ability to sign in and use CaterPro as a ${getRoleLabel(statusTarget.role)}.`
            : ""
        }
        confirmLabel={isDeactivating ? "Deactivate account" : "Activate account"}
        tone={isDeactivating ? "danger" : "success"}
        pending={statusPending}
        onConfirm={() => void confirmStatusChange()}
      />
    </div>
  )
}
