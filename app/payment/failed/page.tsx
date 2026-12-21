import type { Metadata } from "next"
import { Suspense } from "react"

import {
  PaymentResultFallback,
  PaymentResultView,
} from "@/components/customer/payments/PaymentResultView"

export const metadata: Metadata = {
  title: "Payment Failed",
  robots: { index: false, follow: false },
}

/** `/payment/failed` — SSLCommerz failure redirect target. */
export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<PaymentResultFallback />}>
      <PaymentResultView kind="failed" />
    </Suspense>
  )
}
