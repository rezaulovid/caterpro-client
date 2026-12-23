import type { Metadata } from "next"
import { Suspense } from "react"

import { ToastProvider } from "@/components/admin/ui/Toast"
import {
  PaymentResultFallback,
  PaymentResultView,
} from "@/components/customer/payments/PaymentResultView"

export const metadata: Metadata = {
  title: "Payment Cancelled",
  robots: { index: false, follow: false },
}

/** `/payment/cancelled` — SSLCommerz cancellation redirect target. */
export default function PaymentCancelledPage() {
  return (
    <ToastProvider>
      <Suspense fallback={<PaymentResultFallback />}>
        <PaymentResultView kind="cancelled" />
      </Suspense>
    </ToastProvider>
  )
}
