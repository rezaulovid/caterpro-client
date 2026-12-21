"use client"

import { useState } from "react"
import {
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Eye,
  FilterX,
  RefreshCw,
  SearchX,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import {
  FilterField,
  FilterToolbar,
  InfoNotice,
} from "@/components/admin/ui/FilterBar"
import { Select } from "@/components/admin/ui/Field"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { Pagination } from "@/components/admin/ui/Pagination"
import { SearchInput } from "@/components/admin/ui/SearchInput"
import { StatCard } from "@/components/admin/ui/StatCard"
import {
  EmptyState,
  ErrorState,
  Skeleton,
  TableSkeleton,
} from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import {
  TableShell,
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "@/components/admin/ui/Table"
import { useToast } from "@/components/admin/ui/Toast"
import {
  TRANSACTION_STATUS_OPTIONS,
  getTransactionStatusTone,
} from "@/constants/admin"
import { MANAGER_PAGE_SIZE } from "@/constants/manager"
import {
  useDebouncedValue,
  useManagerQuery,
} from "@/hooks/use-manager-api"
import {
  formatDateTime,
  formatNumber,
  formatTaka,
} from "@/lib/admin-format"
import { buildQueryString } from "@/lib/manager-api"
import { cn } from "@/lib/utils"
import type {
  AdminTransaction,
  Pagination as PaginationMeta,
  TransactionStatus,
} from "@/types/admin"
import type { ManagerOverview } from "@/types/manager"

import { PaymentDetailDialog } from "./PaymentDetailDialog"

interface PaymentListEnvelope {
  data: AdminTransaction[]
  pagination?: PaginationMeta
}

type StatusFilter = "all" | TransactionStatus
type SortOption = "newest" | "oldest" | "amount-desc" | "amount-asc"

const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "amount-desc", label: "Amount: high to low" },
  { value: "amount-asc", label: "Amount: low to high" },
]

const SUMMARY_CARD_COUNT = 4

function SummarySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading payment summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {Array.from({ length: SUMMARY_CARD_COUNT }).map((_, index) => (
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
          <Skeleton className="mt-4 h-3 w-36" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  )
}

/**
 * `/dashboard/manager/payments` — read-only ledger of gateway transactions for
 * this manager's bookings. Revenue is counted only from verified `Paid`
 * transactions; pending payments and completed events awaiting payment are
 * tracked separately. Managers can never set a payment status manually.
 */
export function ManagerPaymentsView() {
  const { toast } = useToast()

  /* ------------------------------- Summary ------------------------------- */
  const overviewQuery = useManagerQuery<ManagerOverview>(
    "/analytics/manager/overview"
  )
  const overview = overviewQuery.data

  /* ------------------------------- Filters ------------------------------- */
  const [searchInput, setSearchInput] = useState("")
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 350)
  const [status, setStatus] = useState<StatusFilter>("all")
  const [sort, setSort] = useState<SortOption>("newest")
  const [page, setPage] = useState(1)

  const query = buildQueryString({
    page,
    limit: MANAGER_PAGE_SIZE,
    search: debouncedSearch || undefined,
    status: status === "all" ? undefined : status,
    sort,
  })
  const listQuery = useManagerQuery<PaymentListEnvelope>(`/payments${query}`, {
    raw: true,
  })

  const payments = listQuery.data?.data ?? []
  const pagination: PaginationMeta = listQuery.data?.pagination ?? {
    page,
    limit: MANAGER_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  }

  const hasFilters =
    debouncedSearch !== "" || status !== "all" || sort !== "newest"

  const clearFilters = () => {
    setSearchInput("")
    setStatus("all")
    setSort("newest")
    setPage(1)
  }

  const [detailId, setDetailId] = useState<string | null>(null)

  const refreshAll = () => {
    overviewQuery.refresh()
    listQuery.refresh()
    toast({
      title: "Refreshing payments",
      description: "Fetching the latest gateway transactions and revenue.",
      variant: "info",
    })
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Finance"
        title="Payments & Revenue"
        description="Track the money actually received through the payment gateway and the completed events still awaiting payment."
        actions={
          <AdminButton
            variant="secondary"
            onClick={refreshAll}
            loading={
              (overviewQuery.isLoading && !!overview) ||
              (listQuery.isLoading && !!listQuery.data)
            }
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </AdminButton>
        }
      />

      {/* Summary cards */}
      {overviewQuery.isLoading && !overview ? (
        <SummarySkeleton />
      ) : overviewQuery.error && !overview ? (
        <ErrorState
          compact
          title="We couldn’t load your payment summary"
          message={overviewQuery.error}
          onRetry={overviewQuery.refresh}
        />
      ) : overview ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Revenue Received"
            value={formatTaka(overview.totalRevenueReceived)}
            icon={CircleDollarSign}
            tone="forest"
            helper="Verified Paid transactions only"
          />
          <StatCard
            label="Successful Transactions"
            value={formatNumber(overview.successfulTransactions)}
            icon={CheckCircle2}
            tone="sage"
            helper="Gateway-confirmed payments"
          />
          <StatCard
            label="Pending Payments"
            value={formatNumber(overview.pendingTransactions)}
            icon={Clock}
            tone="orange"
            helper="Transactions awaiting gateway confirmation"
          />
          <StatCard
            label="Completed Bookings Awaiting Payment"
            value={formatNumber(overview.awaitingPayment.count)}
            icon={CalendarClock}
            tone="plum"
            helper={`${formatTaka(overview.awaitingPayment.amount)} not yet received`}
          />
        </div>
      ) : null}

      <InfoNotice
        tone="info"
        icon={<ShieldCheck aria-hidden="true" className="size-4" />}
      >
        <span className="font-semibold">Read-only ledger.</span> Payments are
        initiated and verified by the SSLCommerz gateway. Only verified{" "}
        <span className="font-semibold">Paid</span> transactions are counted as
        received revenue; unpaid, pending or failed transactions are never
        counted, and payment status cannot be changed manually from the
        dashboard.
      </InfoNotice>

      <FilterToolbar>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <FilterField
            label="Search payments"
            className="sm:col-span-2 lg:col-span-5"
          >
            <SearchInput
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value)
                setPage(1)
              }}
              placeholder="Search customer, booking, transaction ID or package…"
              ariaLabel="Search payments"
            />
          </FilterField>

          <FilterField label="Transaction status" className="lg:col-span-3">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as StatusFilter)
                setPage(1)
              }}
              aria-label="Filter by transaction status"
            >
              <option value="all">All statuses</option>
              {TRANSACTION_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FilterField>

          <FilterField label="Sort by" className="lg:col-span-3">
            <Select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SortOption)
                setPage(1)
              }}
              aria-label="Sort payments"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </FilterField>

          <div className="flex items-end lg:col-span-1 lg:justify-end">
            <AdminButton
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              disabled={!hasFilters}
              aria-label="Clear all filters"
              title="Clear filters"
              className="w-full lg:w-auto"
            >
              <FilterX aria-hidden="true" className="size-4" />
              <span className="lg:hidden">Clear filters</span>
            </AdminButton>
          </div>
        </div>

        <p className="mt-3 text-xs text-admin-muted">
          <span className="font-semibold text-admin-ink">
            {formatNumber(pagination.total)}
          </span>{" "}
          transaction{pagination.total === 1 ? "" : "s"}
          {hasFilters ? " match your filters" : " recorded for your bookings"}
        </p>
      </FilterToolbar>

      {listQuery.isLoading && !listQuery.data ? (
        <TableSkeleton rows={6} columns={7} />
      ) : listQuery.error && !listQuery.data ? (
        <ErrorState
          title="We couldn’t load your payments"
          message={listQuery.error}
          onRetry={listQuery.refresh}
        />
      ) : payments.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No payments match your filters"
            description="Try a different search term, transaction status or sort order."
            action={
              <AdminButton variant="secondary" size="sm" onClick={clearFilters}>
                <FilterX aria-hidden="true" className="size-3.5" />
                Clear filters
              </AdminButton>
            }
          />
        ) : (
          <EmptyState
            icon={Wallet}
            title="No payment activity yet"
            description="Once you complete an event, the customer can pay the full booking amount through the gateway. Every payment attempt will be listed here."
          />
        )
      ) : (
        <TableShell
          footer={
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={listQuery.isLoading}
              className="pt-0"
            />
          }
        >
          <table className={cn(tableClasses, "min-w-[1240px]")}>
            <thead className={theadClasses}>
              <tr>
                <th className={thClasses}>Customer Name</th>
                <th className={thClasses}>Booking ID</th>
                <th className={thClasses}>Package Name</th>
                <th className={cn(thClasses, "text-right")}>Payment Amount</th>
                <th className={thClasses}>Payment Method</th>
                <th className={thClasses}>Transaction ID</th>
                <th className={thClasses}>Transaction Status</th>
                <th className={thClasses}>Payment Date</th>
                <th className={cn(thClasses, "text-right")}>Action</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className={trClasses}>
                  <td className={tdClasses}>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={payment.customer.name} size="sm" />
                      <p
                        className="max-w-[140px] truncate text-[13px] font-semibold text-admin-ink"
                        title={payment.customer.name}
                      >
                        {payment.customer.name}
                      </p>
                    </div>
                  </td>
                  <td className={cn(tdClasses, "font-medium whitespace-nowrap")}>
                    {payment.bookingNumber}
                  </td>
                  <td className={tdClasses}>
                    {payment.packageName ? (
                      <p
                        className="max-w-[170px] truncate text-[12.5px] text-admin-ink"
                        title={payment.packageName}
                      >
                        {payment.packageName}
                      </p>
                    ) : (
                      <span className="text-[12px] text-admin-muted">
                        Package unavailable
                      </span>
                    )}
                  </td>
                  <td
                    className={cn(
                      tdClasses,
                      "text-right font-semibold whitespace-nowrap tabular-nums"
                    )}
                  >
                    {formatTaka(payment.amount)}
                  </td>
                  <td className={cn(tdClasses, "whitespace-nowrap text-[12.5px] text-admin-muted")}>
                    {payment.paymentMethod}
                  </td>
                  <td className={tdClasses}>
                    <span
                      className="block max-w-[150px] truncate font-mono text-[11.5px] text-admin-ink"
                      title={payment.transactionId}
                    >
                      {payment.transactionId}
                    </span>
                  </td>
                  <td className={tdClasses}>
                    <StatusBadge
                      tone={getTransactionStatusTone(payment.status)}
                      dot
                    >
                      {payment.status}
                    </StatusBadge>
                  </td>
                  <td className={cn(tdClasses, "whitespace-nowrap")}>
                    {payment.paidAt ? (
                      <>
                        <p className="text-[12px] text-admin-ink">
                          {formatDateTime(payment.paidAt)}
                        </p>
                        <p className="text-[10.5px] text-admin-muted">Paid</p>
                      </>
                    ) : (
                      <>
                        <p className="text-[12px] text-admin-ink">
                          {formatDateTime(payment.createdAt)}
                        </p>
                        <p className="text-[10.5px] text-admin-muted">
                          Initiated
                        </p>
                      </>
                    )}
                  </td>
                  <td className={tdClasses}>
                    <div className="flex justify-end">
                      <AdminButton
                        variant="secondary"
                        size="sm"
                        aria-label={`View payment ${payment.transactionId}`}
                        onClick={() => setDetailId(payment.id)}
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View
                      </AdminButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}

      <PaymentDetailDialog
        transactionId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null)
        }}
      />
    </div>
  )
}
