import type { Metadata } from "next"

import { PaymentsView } from "@/components/customer/payments/PaymentsView"
import { readCustomerSearchParam } from "@/lib/customer-format"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Payments",
  description:
    "Review your payment history and pay in full for completed events through SSLCommerz.",
}

interface CustomerPaymentsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** `/dashboard/customer/payments` — the signed-in customer's transactions. */
export default async function CustomerPaymentsPage({
  searchParams,
}: CustomerPaymentsPageProps) {
  const params = await searchParams
  const initialSearch = readCustomerSearchParam(params, "search")

  return <PaymentsView initialSearch={initialSearch} />
}
