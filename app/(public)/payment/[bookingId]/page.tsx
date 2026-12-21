import type { Metadata } from "next"

import { PaymentPage } from "@/components/customer/payments/PaymentPage"

export const metadata: Metadata = {
  title: "Complete Your Payment",
  description:
    "Securely complete your CaterPro booking payment with SSLCommerz.",
  robots: { index: false, follow: false },
}

interface PaymentPageProps {
  params: Promise<{ bookingId: string }>
}

export default async function BookingPaymentPage({ params }: PaymentPageProps) {
  const { bookingId } = await params
  return <PaymentPage bookingId={bookingId} />
}
