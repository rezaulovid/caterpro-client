"use client"

import { useCallback, useRef, useState } from "react"

import { useToast } from "@/components/admin/ui/Toast"
import { formatTaka } from "@/lib/admin-format"
import { getCustomerErrorMessage } from "@/lib/customer-api"
import { initiateCustomerPayment } from "@/services/customer/customer.service"

/**
 * Starts a backend-verified SSLCommerz payment for a Completed booking the
 * customer owns. The browser only sends the booking id; the backend recomputes
 * the full amount, guards against duplicate payments and returns the gateway
 * redirect URL. On success the browser is sent to the hosted gateway page.
 */
export function useInitiatePayment() {
  const { toast } = useToast()
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null)
  const pendingRef = useRef(false)

  const payNow = useCallback(
    async (bookingId: string, bookingNumber?: string) => {
      if (pendingRef.current) return
      pendingRef.current = true
      setPendingBookingId(bookingId)
      try {
        const result = await initiateCustomerPayment(bookingId)
        toast({
          title: "Redirecting to secure payment",
          description: `Complete the full payment of ${formatTaka(result.amount)} for ${bookingNumber ?? "your booking"} on the SSLCommerz gateway.`,
          variant: "info",
        })
        // Hosted gateway checkout — the backend verifies the result on return.
        window.location.replace(result.gatewayUrl)
      } catch (error) {
        toast({
          title: "Payment could not be started",
          description: getCustomerErrorMessage(error),
          variant: "error",
        })
        pendingRef.current = false
        setPendingBookingId(null)
      }
    },
    [toast]
  )

  return {
    payNow,
    pendingBookingId,
    isPaying: pendingBookingId !== null,
  }
}
