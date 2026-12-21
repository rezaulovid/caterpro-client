import type {
  BookingStatus,
  PaymentStatus,
  TransactionStatus,
} from "@/types/admin"
import type { CustomerBooking } from "@/types/customer"

export function getPaymentStatusLabel(
  status: PaymentStatus | TransactionStatus,
  bookingStatus?: BookingStatus
): string {
  switch (status) {
    case "Paid":
      return "Payment Successful"
    case "Failed":
      return "Payment Failed"
    case "Refunded":
      return "Refunded"
    case "Pending":
      return "Awaiting Payment"
    case "Unpaid":
      return bookingStatus === "Completed" ? "Awaiting Payment" : "Not yet due"
  }
}

export function canPayCustomerBooking(
  booking: Pick<CustomerBooking, "status" | "paymentStatus" | "allowedActions">
): boolean {
  return (
    booking.status === "Completed" &&
    booking.paymentStatus !== "Paid" &&
    booking.allowedActions.canPay
  )
}
