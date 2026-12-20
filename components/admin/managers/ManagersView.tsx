"use client"

import { useState } from "react"
import { RefreshCw, UsersRound, X } from "lucide-react"

import { ADMIN_PAGE_SIZE } from "@/constants/admin"
import { useAdminQuery, useDebouncedValue } from "@/hooks/use-admin-api"
import { buildQueryString, getErrorMessage } from "@/lib/admin-api"
import type {
  AdminListEnvelope,
  AdminManager,
  ManagerApprovalStatus,
} from "@/types/admin"
import {
  setManagerActive,
  setManagerApproval,
} from "@/services/admin/admin.service"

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
import { ManagerDetailDialog } from "./ManagerDetailDialog"
import { ManagerTable } from "./ManagerTable"
import {
  getManagerActionCopy,
  type ManagerAction,
  type ManagerActionTarget,
} from "./types"

type ApprovalFilter = "all" | ManagerApprovalStatus
type AccountFilter = "all" | "active" | "inactive"

interface PendingAction {
  action: ManagerAction
  manager: ManagerActionTarget
}

/** Admin manager directory (`/dashboard/admin/managers`). */
export function ManagersView() {
  const { toast } = useToast()

  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [approval, setApproval] = useState<ApprovalFilter>("all")
  const [account, setAccount] = useState<AccountFilter>("all")
  const [page, setPage] = useState(1)

  const [detailId, setDetailId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [actionPending, setActionPending] = useState(false)

  const query = buildQueryString({
    page,
    limit: ADMIN_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    approvalStatus: approval === "all" ? undefined : approval,
    isActive: account === "all" ? undefined : account === "active",
  })
  const { data, error, isLoading, refresh } =
    useAdminQuery<AdminListEnvelope<AdminManager>>(`/managers${query}`, {
      raw: true,
    })

  const managers = data?.data ?? []
  const pagination = data?.pagination ?? {
    page,
    limit: ADMIN_PAGE_SIZE,
    total: managers.length,
    totalPages: 1,
  }
  const hasFilters = search.trim() !== "" || approval !== "all" || account !== "all"

  function clearFilters() {
    setSearch("")
    setApproval("all")
    setAccount("all")
    setPage(1)
  }

  function openAction(action: ManagerAction, manager: ManagerActionTarget) {
    setDetailId(null)
    setPendingAction({ action, manager })
  }

  async function confirmAction() {
    if (!pendingAction || actionPending) return
    const { action, manager } = pendingAction
    setActionPending(true)
    try {
      if (action === "approve") {
        await setManagerApproval(manager.id, "approved")
      } else if (action === "reject") {
        await setManagerApproval(manager.id, "rejected")
      } else {
        await setManagerActive(manager.id, action === "activate")
      }
      const copy = getManagerActionCopy(action, manager)
      toast({
        title: copy.successTitle,
        description: copy.successDescription,
        variant: "success",
      })
      setPendingAction(null)
      refresh()
    } catch (caught) {
      toast({
        title: "Action couldn’t be completed",
        description: getErrorMessage(caught),
        variant: "error",
      })
    } finally {
      setActionPending(false)
    }
  }

  const copy = pendingAction
    ? getManagerActionCopy(pendingAction.action, pendingAction.manager)
    : null

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Team"
        title="Catering Managers"
        description="Review, approve and manage the catering managers who publish packages on CaterPro. Approval status and account access are controlled separately."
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
              placeholder="Search managers by name or email…"
              ariaLabel="Search catering managers"
            />
          </FilterField>
          <FilterField label="Approval status">
            <Select
              aria-label="Filter by approval status"
              value={approval}
              onChange={(event) => {
                setApproval(event.target.value as ApprovalFilter)
                setPage(1)
              }}
            >
              <option value="all">All approvals</option>
              <option value="pending">Pending review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Select>
          </FilterField>
          <FilterField label="Account status">
            <Select
              aria-label="Filter by account status"
              value={account}
              onChange={(event) => {
                setAccount(event.target.value as AccountFilter)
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
        <TableSkeleton rows={6} columns={7} />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load catering managers"
          message={error}
          onRetry={refresh}
        />
      ) : data && managers.length === 0 ? (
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
              hasFilters
                ? "No managers match your filters"
                : "No catering managers yet"
            }
            description={
              hasFilters
                ? "Try a different search term or widen the approval and account filters."
                : "Promote a customer to Catering Manager from the Customers page and they will appear here for review."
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
            <ManagerTable
              managers={managers}
              onView={(manager) => setDetailId(manager.id)}
              onAction={openAction}
            />
          </TableShell>
        </div>
      ) : null}

      <ManagerDetailDialog
        managerId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
        onAction={openAction}
      />

      <ConfirmDialog
        open={pendingAction !== null && copy !== null}
        onOpenChange={(open) => {
          if (!open && !actionPending) setPendingAction(null)
        }}
        title={copy?.title ?? ""}
        description={copy?.description ?? ""}
        confirmLabel={copy?.confirmLabel}
        tone={copy?.tone}
        pending={actionPending}
        onConfirm={() => void confirmAction()}
      />
    </div>
  )
}
