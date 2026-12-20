import type { Metadata } from "next"

import { TransactionsView } from "@/components/admin/transactions/TransactionsView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Transactions",
  description:
    "Review gateway payment attempts, revenue received, pending payments and completed events awaiting payment.",
}

/** `/dashboard/admin/transactions` — read-only payment monitoring. */
export default function AdminTransactionsPage() {
  return <TransactionsView />
}
