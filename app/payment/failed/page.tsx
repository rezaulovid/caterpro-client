import type { Metadata } from "next"
import { Suspense } from "react"

import { ToastProvider } from "@/components/admin/ui/Toast"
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
    <ToastProvider>
      <Suspense fallback={<PaymentResultFallback />}>
        <PaymentResultView kind="failed" />
      </Suspense>
    </ToastProvider>
  )
}
