"use client"

import { useState } from "react"
import Link from "next/link"
import { Info, ReceiptText, RefreshCw, X } from "lucide-react"

import { ADMIN_PAGE_SIZE, adminRoutes } from "@/constants/admin"
import { useAdminQuery, useDebouncedValue } from "@/hooks/use-admin-api"
import { buildQueryString } from "@/lib/admin-api"
import { formatNumber } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type {
  AdminListEnvelope,
  AdminManager,
  AdminTransaction,
  AdminTransactionSummary,
  TransactionStatus,
} from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { FilterField, FilterToolbar, InfoNotice } from "../ui/FilterBar"
import { Select } from "../ui/Field"
import { PageHeader } from "../ui/PageHeader"
import { Pagination } from "../ui/Pagination"
import { SearchInput } from "../ui/SearchInput"
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  TableSkeleton,
} from "../ui/States"
import { TableShell } from "../ui/Table"
import { TransactionDetailDialog } from "./TransactionDetailDialog"
import { TransactionSummaryCards } from "./TransactionSummaryCards"
import { TransactionTable } from "./TransactionTable"

type StatusFilter = "all" | TransactionStatus
type SortOption = "newest" | "oldest" | "amount-desc" | "amount-asc"

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount-desc", label: "Amount: high to low" },
  { value: "amount-asc", label: "Amount: low to high" },
]

const STATUS_TAB_ORDER: readonly StatusFilter[] = [
  "all",
  "Paid",
  "Pending",
  "Failed",
  "Refunded",
]

/**
 * Transaction monitoring (`/dashboard/admin/transactions`): every payment
 * attempt recorded by the gateway plus revenue and backlog summaries.
 * Administrators observe only — payment state is written by gateway callbacks.
 */
export function TransactionsView() {
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search)
  const [status, setStatus] = useState<StatusFilter>("all")
  const [managerId, setManagerId] = useState("all")
  const [sort, setSort] = useState<SortOption>("newest")
  const [page, setPage] = useState(1)
  const [detailId, setDetailId] = useState<string | null>(null)

  const summaryQuery = useAdminQuery<AdminTransactionSummary>(
    "/transactions/summary"
  )
  const summary = summaryQuery.data

  const managersQuery = useAdminQuery<AdminListEnvelope<AdminManager>>(
    "/managers?page=1&limit=50",
    { raw: true }
  )
  const managers = managersQuery.data?.data ?? []

  const query = buildQueryString({
    page,
    limit: ADMIN_PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status: status === "all" ? undefined : status,
    managerId: managerId === "all" ? undefined : managerId,
    sort,
  })
  const { data, error, isLoading, refresh } = useAdminQuery<
    AdminListEnvelope<AdminTransaction>
  >(`/transactions${query}`, { raw: true })

  const transactions = data?.data ?? []
  const pagination = data?.pagination ?? {
    page,
    limit: ADMIN_PAGE_SIZE,
    total: transactions.length,
    totalPages: 1,
  }
  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    managerId !== "all" ||
    sort !== "newest"
  const refreshing = isLoading || summaryQuery.isLoading

  const tabCounts: Record<StatusFilter, number | undefined> = {
    all: summary?.totalTransactions,
    Paid: summary?.successful.count,
    Pending: summary?.pending.count,
    Failed: summary?.failed.count,
    Refunded: summary?.refunded.count,
  }

  function refreshAll() {
    refresh()
    summaryQuery.refresh()
  }

  function clearFilters() {
    setSearch("")
    setStatus("all")
    setManagerId("all")
    setSort("newest")
    setPage(1)
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Transactions"
        description="Every payment attempt recorded by the gateway, with the revenue actually received and the payments still outstanding."
        actions={
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={refreshAll}
            disabled={refreshing}
          >
            <RefreshCw
              aria-hidden="true"
              className={cn("size-4", refreshing && "animate-spin")}
            />
            Refresh
          </AdminButton>
        }
      />

      {summaryQuery.isLoading && !summary ? (
        <CardGridSkeleton cards={6} />
      ) : summaryQuery.error && !summary ? (
        <ErrorState
          compact
          title="We couldn’t load the payment summary"
          message={summaryQuery.error}
          onRetry={summaryQuery.refresh}
        />
      ) : summary ? (
        <div aria-busy={summaryQuery.isLoading}>
          <TransactionSummaryCards summary={summary} />
        </div>
      ) : null}

      <InfoNotice icon={<Info aria-hidden="true" className="size-4" />}>
        <span className="font-semibold">Read-only finance view.</span> Payments
        are confirmed only through verified payment-gateway callbacks, so there
        is no manual “mark as paid” action. Revenue counts settled (Paid)
        transactions only; pending, failed and refunded amounts are reported
        separately. Related bookings are on the{" "}
        <Link
          href={adminRoutes.bookings}
          className="font-semibold underline underline-offset-2"
        >
          Bookings
        </Link>{" "}
        page.
      </InfoNotice>

      <div className="admin-scroll -mx-1 overflow-x-auto px-1 pb-1">
        <div
          role="group"
          aria-label="Filter transactions by status"
          className="inline-flex min-w-full items-center gap-1.5 rounded-2xl border border-admin-line bg-admin-ivory p-1.5 shadow-admin-card sm:min-w-0"
        >
          {STATUS_TAB_ORDER.map((tab) => {
            const active = status === tab
            const count = tabCounts[tab]
            const label = tab === "all" ? "All transactions" : tab
            return (
              <button
                key={tab}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatus(tab)
                  setPage(1)
                }}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none sm:flex-none",
                  active
                    ? "bg-admin-forest text-admin-ivory shadow-[0_10px_24px_-16px_rgba(6,78,59,0.9)]"
                    : "text-admin-muted hover:bg-admin-cream hover:text-admin-ink"
                )}
              >
                {tab !== "all" ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      active
                        ? "bg-admin-cream"
                        : tab === "Paid"
                          ? "bg-[#168653]"
                          : tab === "Pending"
                            ? "bg-[#e69a32]"
                            : tab === "Failed"
                              ? "bg-[#dc4c4c]"
                              : "bg-[#4a7fb5]"
                    )}
                  />
                ) : null}
                {label}
                {typeof count === "number" ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold tabular-nums",
                      active
                        ? "bg-admin-ivory/15 text-admin-cream"
                        : "bg-admin-cream text-admin-muted"
                    )}
                  >
                    {formatNumber(count)}
                  </span>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      <FilterToolbar>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Search" className="sm:col-span-2">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value)
                setPage(1)
              }}
              placeholder="Search by transaction ID, booking number, customer or manager…"
              ariaLabel="Search transactions"
            />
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

          <FilterField label="Sort by">
            <Select
              aria-label="Sort transactions"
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
        <TableSkeleton rows={6} columns={9} />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load transactions"
          message={error}
          onRetry={refreshAll}
        />
      ) : data && transactions.length === 0 ? (
        <div
          className={
            hasFilters
              ? "rounded-2xl border border-dashed border-admin-line bg-admin-cream/35"
              : undefined
          }
        >
          <EmptyState
            icon={ReceiptText}
            title={
              hasFilters
                ? "No transactions match your filters"
                : "No transactions yet"
            }
            description={
              hasFilters
                ? "Try a different search term, choose another status tab, or widen the manager filter."
                : "Payment attempts appear here once customers start paying for confirmed bookings."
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
            <TransactionTable
              transactions={transactions}
              onView={(transaction) => setDetailId(transaction.id)}
            />
          </TableShell>
        </div>
      ) : null}

      <TransactionDetailDialog
        transactionId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
      />
    </div>
  )
}
