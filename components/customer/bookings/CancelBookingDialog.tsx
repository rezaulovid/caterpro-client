"use client"

import { useState } from "react"
import { AlertTriangle } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { FormError, FormField, Textarea } from "@/components/admin/ui/Field"
import { Modal } from "@/components/admin/ui/Modal"
import { useToast } from "@/components/admin/ui/Toast"
import { formatDate } from "@/lib/admin-format"
import { getCustomerErrorMessage } from "@/lib/customer-api"
import { cancelCustomerBooking } from "@/services/customer/customer.service"
import type { CustomerBooking } from "@/types/customer"

const MAX_REASON_LENGTH = 500

export interface CancelBookingDialogProps {
  booking: CustomerBooking | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onCancelled: (updated: CustomerBooking) => void
}

/**
 * Confirmation dialog for cancelling a Pending booking request, with an
 * optional reason. The backend re-checks ownership and Pending status.
 */
export function CancelBookingDialog({
  booking,
  open,
  onOpenChange,
  onCancelled,
}: CancelBookingDialogProps) {
  const { toast } = useToast()
  const [reason, setReason] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Callers mount this dialog only while a booking is targeted, so every
  // cancellation flow starts with a clean reason and error state.
  if (!booking) return null

  const handleConfirm = async () => {
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const updated = await cancelCustomerBooking(booking.id, reason)
      toast({
        title: "Booking request cancelled",
        description: `${booking.bookingNumber} is now cancelled. No payment is due.`,
        variant: "success",
      })
      onCancelled(updated)
      onOpenChange(false)
    } catch (caught) {
      const message = getCustomerErrorMessage(caught)
      setError(message)
      toast({
        title: "Couldn’t cancel this booking",
        description: message,
        variant: "error",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
      title="Cancel booking request"
      description={`${booking.bookingNumber} · ${booking.package.name}`}
      size="md"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Keep booking
          </AdminButton>
          <AdminButton
            variant="danger"
            loading={pending}
            onClick={() => void handleConfirm()}
          >
            {pending ? "Cancelling…" : "Cancel booking"}
          </AdminButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-[#f3c4c2] bg-[#fff8f7] px-4 py-3.5">
          <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[#fdeceb] text-admin-danger">
            <AlertTriangle aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0 text-[13px] leading-relaxed text-admin-muted">
            <p className="font-semibold text-admin-ink">
              This action can’t be undone.
            </p>
            <p className="mt-0.5">
              Your request for{" "}
              <span className="font-medium text-admin-ink">
                {booking.package.name}
              </span>{" "}
              on {formatDate(booking.eventDate)} will be cancelled and the
              catering manager will be notified. You can always send a new
              request later.
            </p>
          </div>
        </div>

        <FormError message={error} />

        <FormField
          label="Reason for cancelling"
          htmlFor="cancel-booking-reason"
          hint={`Optional — helps the catering manager improve their service (${reason.length}/${MAX_REASON_LENGTH}).`}
        >
          <Textarea
            id="cancel-booking-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. Our event date changed…"
            maxLength={MAX_REASON_LENGTH}
            rows={3}
            disabled={pending}
          />
        </FormField>
      </div>
    </Modal>
  )
}
