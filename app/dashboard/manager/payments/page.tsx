import type { Metadata } from "next"

import { ManagerPaymentsView } from "@/components/manager/payments/ManagerPaymentsView"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Payments & Revenue",
  description:
    "Track received revenue, successful transactions and completed bookings awaiting payment.",
}

/** `/dashboard/manager/payments` — read-only payments and revenue ledger. */
export default function ManagerPaymentsPage() {
  return <ManagerPaymentsView />
}
