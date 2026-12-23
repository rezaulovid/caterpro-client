import type { Metadata } from "next"
import { Suspense } from "react"

import { ToastProvider } from "@/components/admin/ui/Toast"
import {
  PaymentResultFallback,
  PaymentResultView,
} from "@/components/customer/payments/PaymentResultView"

export const metadata: Metadata = {
  title: "Payment Result",
  robots: { index: false, follow: false },
}

/** `/payment/success` — SSLCommerz success redirect target (server-verified). */
export default function PaymentSuccessPage() {
  return (
    <ToastProvider>
      <Suspense fallback={<PaymentResultFallback />}>
        <PaymentResultView kind="success" />
      </Suspense>
    </ToastProvider>
  )
}
