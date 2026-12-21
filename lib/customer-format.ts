import type { MonthlyTrendPoint } from "@/components/admin/charts/MonthlyTrendChart"
import {
  BOOKING_PROGRESS_STEPS,
  TERMINAL_BOOKING_STATUSES,
  TERMINAL_STATUS_COPY,
  type BookingProgressStep,
} from "@/constants/customer"
import type {
  BookingStatus,
  BookingStatusEntry,
  CustomerBooking,
  StatusDistributionPoint,
} from "@/types/customer"

/** Display and aggregation helpers for the CaterPro customer dashboard. */

/* -------------------------------------------------------------------------- */
/* Overview aggregations (derived only from the customer's own real bookings) */
/* -------------------------------------------------------------------------- */

export interface CustomerMonthlyOverviewRow {
  /** `YYYY-MM` month key, ordered oldest → newest. */
  month: string
  /** Every request submitted in the month. */
  requests: number
  /** Confirmed, in preparation or in progress. */
  active: number
  completed: number
  /** Rejected or cancelled requests. */
  closed: number
  /** Combined value of requests that were not cancelled or rejected. */
  value: number
}

function monthKeyOf(value: string | Date): string | null {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  return `${year}-${month}`
}

function shiftMonthKey(reference: Date, offsetMonths: number): string {
  const shifted = new Date(
    Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth() + offsetMonths, 1)
  )
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}`
}

/**
 * Groups the customer's real bookings by the month the request was submitted
 * and returns both the chart series and a richer table for the overview.
 */
export function buildCustomerMonthlyOverview(
  bookings: readonly CustomerBooking[],
  monthCount = 6,
  reference = new Date()
): { points: MonthlyTrendPoint[]; rows: CustomerMonthlyOverviewRow[] } {
  const buckets = new Map<string, CustomerMonthlyOverviewRow>()
  const months: string[] = []
  for (let offset = -(monthCount - 1); offset <= 0; offset += 1) {
    const key = shiftMonthKey(reference, offset)
    months.push(key)
    buckets.set(key, {
      month: key,
      requests: 0,
      active: 0,
      completed: 0,
      closed: 0,
      value: 0,
    })
  }

  for (const booking of bookings) {
    const key = monthKeyOf(booking.createdAt)
    const bucket = key ? buckets.get(key) : undefined
    if (!bucket) continue
    bucket.requests += 1
    if (booking.status === "Completed") {
      bucket.completed += 1
    } else if (booking.status === "Rejected" || booking.status === "Cancelled") {
      bucket.closed += 1
    } else if (
      booking.status === "Confirmed" ||
      booking.status === "Preparation" ||
      booking.status === "In Progress"
    ) {
      bucket.active += 1
    }
    if (booking.status !== "Rejected" && booking.status !== "Cancelled") {
      bucket.value += booking.totalAmount
    }
  }

  const rows = months
    .map((month) => buckets.get(month))
    .filter((row): row is CustomerMonthlyOverviewRow => Boolean(row))
  const points: MonthlyTrendPoint[] = rows.map((row) => ({
    month: row.month,
    bookings: row.requests,
    completed: row.completed,
  }))

  return { points, rows }
}

/** Counts bookings per status for the status distribution donut chart. */
export function getBookingStatusDistribution(
  bookings: readonly CustomerBooking[]
): StatusDistributionPoint[] {
  const counts = new Map<string, number>()
  for (const booking of bookings) {
    counts.set(booking.status, (counts.get(booking.status) ?? 0) + 1)
  }
  return Array.from(counts.entries()).map(([status, count]) => ({
    status,
    count,
  }))
}

/* -------------------------------------------------------------------------- */
/* Booking progress timeline                                                  */
/* -------------------------------------------------------------------------- */

export type BookingProgressState = "completed" | "current" | "upcoming"

export interface BookingProgressStepView extends BookingProgressStep {
  state: BookingProgressState
  changedAt: string | null
  note: string | null
}

export interface BookingTerminalView {
  status: "Rejected" | "Cancelled"
  title: string
  description: string
  changedAt: string | null
  note: string | null
}

export interface BookingProgressView {
  steps: BookingProgressStepView[]
  terminal: BookingTerminalView | null
  /** Index of the active happy-path step (0–4). */
  currentIndex: number
}

function findHistoryEntry(
  history: readonly BookingStatusEntry[] | undefined,
  status: BookingStatus
): BookingStatusEntry | null {
  if (!history || history.length === 0) return null
  // History is appended chronologically; the latest matching entry wins.
  for (let index = history.length - 1; index >= 0; index -= 1) {
    const entry = history[index]
    if (entry && entry.status === status) return entry
  }
  return null
}

/**
 * Derives the visual timeline for a booking: Pending → Confirmed → Preparation
 * → In Progress → Completed, with a separate terminal card for Rejected or
 * Cancelled requests.
 */
export function getBookingProgressView(
  booking: Pick<CustomerBooking, "status" | "statusHistory">
): BookingProgressView {
  const isTerminal = TERMINAL_BOOKING_STATUSES.includes(booking.status)
  const happyIndex = BOOKING_PROGRESS_STEPS.findIndex(
    (step) => step.status === booking.status
  )
  const currentIndex = isTerminal ? 0 : Math.max(happyIndex, 0)

  const steps: BookingProgressStepView[] = BOOKING_PROGRESS_STEPS.map(
    (step, index) => {
      const entry = findHistoryEntry(booking.statusHistory, step.status)
      let state: BookingProgressState
      if (isTerminal) {
        state = index === 0 ? "completed" : "upcoming"
      } else if (index < currentIndex) {
        state = "completed"
      } else if (index === currentIndex) {
        state =
          booking.status === "Completed" ? "completed" : "current"
      } else {
        state = "upcoming"
      }
      return {
        ...step,
        state,
        changedAt: entry?.changedAt ?? null,
        note: entry?.note ?? null,
      }
    }
  )

  let terminal: BookingTerminalView | null = null
  if (booking.status === "Rejected" || booking.status === "Cancelled") {
    const copy = TERMINAL_STATUS_COPY[booking.status]
    const entry = findHistoryEntry(booking.statusHistory, booking.status)
    terminal = {
      status: booking.status,
      title: copy.title,
      description: copy.description,
      changedAt: entry?.changedAt ?? null,
      note: entry?.note ?? null,
    }
  }

  return { steps, terminal, currentIndex }
}

const BOOKING_STAGE_LABELS: Record<BookingStatus, string> = {
  Pending: "Awaiting manager review",
  Confirmed: "Booking confirmed",
  Preparation: "Preparation underway",
  "In Progress": "Event in progress",
  Completed: "Event completed",
  Rejected: "Request rejected",
  Cancelled: "Booking cancelled",
}

/** Short plain-language stage description for booking tables and headers. */
export function getBookingStageLabel(status: BookingStatus): string {
  return BOOKING_STAGE_LABELS[status] ?? status
}

/* -------------------------------------------------------------------------- */
/* Booking form helpers                                                       */
/* -------------------------------------------------------------------------- */

/** Local-time `YYYY-MM-DD` for the earliest selectable event date (tomorrow). */
export function getMinimumEventDateValue(reference = new Date()): string {
  const tomorrow = new Date(
    reference.getFullYear(),
    reference.getMonth(),
    reference.getDate() + 1
  )
  const month = String(tomorrow.getMonth() + 1).padStart(2, "0")
  const day = String(tomorrow.getDate()).padStart(2, "0")
  return `${tomorrow.getFullYear()}-${month}-${day}`
}

/**
 * Validates the locally entered event date. The backend independently rejects
 * any event date that is not strictly in the future.
 */
export function validateEventDateInput(value: string): string | undefined {
  if (!value) return "Please choose your event date."
  const selected = new Date(`${value}T00:00:00`)
  if (Number.isNaN(selected.getTime())) return "Please choose a valid event date."
  if (selected.getTime() <= Date.now()) {
    return "Event date must be in the future."
  }
  return undefined
}

/**
 * Reads a single optional string from a Next.js page `searchParams` object
 * (for example the `search` term forwarded by the header quick search).
 */
export function readCustomerSearchParam(
  searchParams: Record<string, string | string[] | undefined> | undefined,
  key: string,
  maxLength = 120
): string {
  const raw = searchParams?.[key]
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== "string") return ""
  return value.trim().slice(0, maxLength)
}

/** Human label for a payment method returned by the gateway. */
export function getPaymentMethodLabel(method: string | null | undefined): string {
  if (!method) return "—"
  const normalized = method.trim()
  if (!normalized) return "—"
  const known: Record<string, string> = {
    sslcommerz: "SSLCommerz",
    bkash: "bKash",
    nagad: "Nagad",
    rocket: "Rocket",
    card: "Card",
    internet_banking: "Internet Banking",
    mobile_banking: "Mobile Banking",
    "mobile banking": "Mobile Banking",
    "internet banking": "Internet Banking",
  }
  return known[normalized.toLowerCase()] ?? normalized
}
