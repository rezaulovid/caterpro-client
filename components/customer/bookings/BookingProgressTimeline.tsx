"use client"

import {
  Ban,
  Check,
  CircleAlert,
  Clock3,
  XCircle,
} from "lucide-react"

import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { formatDateTime } from "@/lib/admin-format"
import {
  getBookingProgressView,
  type BookingProgressState,
} from "@/lib/customer-format"
import type { CustomerBooking } from "@/types/customer"
import { cn } from "@/lib/utils"

const STEP_CIRCLE_STYLES: Record<BookingProgressState, string> = {
  completed: "bg-admin-forest text-white",
  current: "bg-admin-orange text-white ring-4 ring-admin-orange/20",
  upcoming: "border border-admin-line bg-admin-ivory text-admin-muted",
}

const STEP_LABEL_STYLES: Record<BookingProgressState, string> = {
  completed: "text-admin-ink",
  current: "text-admin-forest",
  upcoming: "text-admin-muted",
}

export interface BookingProgressTimelineProps {
  booking: Pick<
    CustomerBooking,
    "status" | "statusHistory" | "rejectionReason"
  >
}

/**
 * Visual booking journey: Pending → Confirmed → Preparation → In Progress →
 * Completed, annotated with real status-history timestamps and notes. Rejected
 * and Cancelled requests show their terminal state card instead.
 */
export function BookingProgressTimeline({
  booking,
}: BookingProgressTimelineProps) {
  const { steps, terminal } = getBookingProgressView(booking)
  const isRejected = terminal?.status === "Rejected"

  return (
    <div className="space-y-5">
      <ol className="space-y-1" aria-label="Booking progress">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1
          const isCompleted = step.state === "completed"
          const isCurrent = step.state === "current"
          return (
            <li key={step.status} className="relative flex gap-4 pb-5 last:pb-0">
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-9 left-[15px] h-[calc(100%-28px)] w-0.5 rounded-full",
                    isCompleted ? "bg-admin-forest/70" : "bg-admin-line"
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                  STEP_CIRCLE_STYLES[step.state]
                )}
              >
                {isCompleted ? (
                  <Check className="size-4" strokeWidth={2.4} />
                ) : isCurrent ? (
                  <span className="size-2.5 rounded-full bg-white" />
                ) : (
                  index + 1
                )}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      STEP_LABEL_STYLES[step.state]
                    )}
                  >
                    {step.title}
                  </p>
                  {isCurrent ? (
                    <StatusBadge tone="orange" dot>
                      Current stage
                    </StatusBadge>
                  ) : null}
                  {isCompleted && step.status === "Completed" ? (
                    <StatusBadge tone="success">Event delivered</StatusBadge>
                  ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-admin-muted sm:text-[13px]">
                  {step.description}
                </p>
                {step.changedAt ? (
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-admin-muted">
                    <Clock3 aria-hidden="true" className="size-3.5" />
                    {formatDateTime(step.changedAt)}
                  </p>
                ) : null}
                {step.note ? (
                  <p className="mt-1.5 rounded-lg bg-admin-cream/60 px-2.5 py-1.5 text-xs leading-relaxed text-admin-muted">
                    {step.note}
                  </p>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>

      {terminal ? (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-2xl border px-4 py-4",
            isRejected
              ? "border-[#f3c4c2] bg-[#fff8f7]"
              : "border-admin-line bg-admin-cream/45"
          )}
        >
          <span
            className={cn(
              "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
              isRejected
                ? "bg-[#fdeceb] text-admin-danger"
                : "bg-admin-cream text-admin-muted"
            )}
          >
            {isRejected ? (
              <CircleAlert aria-hidden="true" className="size-5" />
            ) : (
              <Ban aria-hidden="true" className="size-5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-admin-ink">
                {terminal.title}
              </p>
              <StatusBadge
                tone={isRejected ? "danger" : "neutral"}
                dot
              >
                {terminal.status}
              </StatusBadge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-admin-muted sm:text-[13px]">
              {terminal.description}
            </p>
            {isRejected && booking.rejectionReason ? (
              <p className="mt-2 rounded-xl border border-[#f3c4c2] bg-white/70 px-3 py-2 text-xs leading-relaxed text-admin-ink">
                <span className="font-semibold">Manager’s reason: </span>
                {booking.rejectionReason}
              </p>
            ) : null}
            {terminal.changedAt ? (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-medium text-admin-muted">
                <Clock3 aria-hidden="true" className="size-3.5" />
                {formatDateTime(terminal.changedAt)}
              </p>
            ) : null}
            {terminal.note &&
            !(isRejected && booking.rejectionReason) ? (
              <p className="mt-1.5 text-xs leading-relaxed text-admin-muted">
                {terminal.note}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {booking.status === "Pending" ? (
        <p className="flex items-start gap-2 rounded-xl border border-[#f2d7a4] bg-[#fdf7ea] px-3.5 py-3 text-xs leading-relaxed text-[#8a5a14]">
          <XCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          Your request is waiting for the catering manager to accept or reject
          it. You can cancel it yourself at any time while it stays Pending.
        </p>
      ) : null}
    </div>
  )
}
