"use client"

import { Eye } from "lucide-react"

import { getTransactionStatusTone } from "@/constants/admin"
import { formatDateTime, formatTaka } from "@/lib/admin-format"
import { getPaymentStatusLabel } from "@/lib/payment-format"
import { cn } from "@/lib/utils"
import type { AdminTransaction } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
} from "../ui/Table"

export interface TransactionTableProps {
  transactions: readonly AdminTransaction[]
  onView: (transaction: AdminTransaction) => void
}

/** Read-only payment attempts recorded by the gateway. */
export function TransactionTable({
  transactions,
  onView,
}: TransactionTableProps) {
  return (
    <table className={cn(tableClasses, "min-w-[1380px]")}>
      <thead className={theadClasses}>
        <tr>
          <th className={thClasses}>Transaction ID</th>
          <th className={thClasses}>Booking ID</th>
          <th className={thClasses}>Customer Name</th>
          <th className={thClasses}>Catering Manager</th>
          <th className={thClasses}>Package Name</th>
          <th className={cn(thClasses, "text-right")}>Payment Amount</th>
          <th className={thClasses}>Payment Method</th>
          <th className={thClasses}>Transaction date</th>
          <th className={thClasses}>Payment Status</th>
          <th className={cn(thClasses, "text-right")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((transaction) => (
          <tr key={transaction.id} className={trClasses}>
            <td className={tdClasses}>
              <p
                className="max-w-[190px] truncate font-mono text-xs font-medium text-admin-ink"
                title={transaction.transactionId}
              >
                {transaction.transactionId}
              </p>
            </td>
            <td className={tdClasses}>
              <p className="text-[13px] font-semibold whitespace-nowrap text-admin-ink">
                {transaction.bookingNumber}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[150px] truncate text-[13px] text-admin-ink"
                title={transaction.customer.name}
              >
                {transaction.customer.name}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[150px] truncate text-[13px] text-admin-ink"
                title={transaction.manager.name}
              >
                {transaction.manager.name}
              </p>
            </td>
            <td className={tdClasses}>
              <p
                className="max-w-[180px] truncate text-[13px] text-admin-ink"
                title={transaction.packageName ?? "Package unavailable"}
              >
                {transaction.packageName ?? "Package unavailable"}
              </p>
            </td>
            <td
              className={cn(
                tdClasses,
                "text-right font-semibold whitespace-nowrap tabular-nums"
              )}
            >
              {formatTaka(transaction.amount)}
            </td>
            <td className={tdClasses}>
              <p className="text-[13px] whitespace-nowrap text-admin-ink">
                {transaction.paymentMethod}
              </p>
              <p className="mt-0.5 text-[11px] text-admin-muted">
                {transaction.currency}
              </p>
            </td>
            <td className={cn(tdClasses, "whitespace-nowrap")}>
              {formatDateTime(transaction.createdAt)}
            </td>
            <td className={tdClasses}>
              <StatusBadge tone={getTransactionStatusTone(transaction.status)} dot>
                {getPaymentStatusLabel(transaction.status)}
              </StatusBadge>
            </td>
            <td className={tdClasses}>
              <div className="flex justify-end">
                <AdminButton
                  variant="secondary"
                  size="sm"
                  aria-label={`View transaction ${transaction.transactionId}`}
                  onClick={() => onView(transaction)}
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
  )
}
