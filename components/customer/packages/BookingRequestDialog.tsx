"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import {
  CalendarDays,
  CircleDollarSign,
  MapPin,
  Send,
  UsersRound,
} from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import {
  FormError,
  FormField,
  Input,
  Textarea,
} from "@/components/admin/ui/Field"
import { Modal } from "@/components/admin/ui/Modal"
import { useToast } from "@/components/admin/ui/Toast"
import {
  customerBookingDetailsRoute,
  EVENT_TYPE_SUGGESTIONS,
} from "@/constants/customer"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import { getCustomerErrorMessage } from "@/lib/customer-api"
import {
  getMinimumEventDateValue,
  validateEventDateInput,
} from "@/lib/customer-format"
import { createCustomerBooking } from "@/services/customer/customer.service"
import type { CustomerBooking, CustomerPackage } from "@/types/customer"

const FORM_ID = "customer-booking-request-form"
const MAX_INSTRUCTIONS = 2000

type FieldKey =
  | "eventType"
  | "eventDate"
  | "location"
  | "guestCount"
  | "specialInstructions"

type FieldErrors = Partial<Record<FieldKey, string>>

const FIELD_IDS: Record<FieldKey, string> = {
  eventType: "booking-event-type",
  eventDate: "booking-event-date",
  location: "booking-location",
  guestCount: "booking-guest-count",
  specialInstructions: "booking-special-instructions",
}

interface FormValues {
  eventType: string
  eventDate: string
  location: string
  guestCount: string
  specialInstructions: string
}

function initialValues(pkg: CustomerPackage | null): FormValues {
  return {
    eventType: "",
    eventDate: "",
    location: "",
    guestCount: pkg ? String(pkg.minimumGuests) : "",
    specialInstructions: "",
  }
}

export interface BookingRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pkg: CustomerPackage | null
  onBooked?: (booking: CustomerBooking) => void
}

/**
 * Booking request form for a published package. Only the customer's event
 * details are sent; the backend validates every field and computes the
 * authoritative total (`pricePerPerson × guestCount`) itself.
 */
export function BookingRequestDialog({
  open,
  onOpenChange,
  pkg,
  onBooked,
}: BookingRequestDialogProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [values, setValues] = useState<FormValues>(() => initialValues(pkg))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // The parent mounts a fresh dialog (keyed per request) for every booking
  // flow, so the form always starts from clean, package-aware defaults.
  const [minDate] = useState(() => getMinimumEventDateValue())

  if (!pkg) return null

  const updateValue = (key: FieldKey, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const parsedGuests = Number(values.guestCount)
  const estimatedGuests =
    Number.isFinite(parsedGuests) && parsedGuests >= 1
      ? Math.floor(parsedGuests)
      : 0
  const estimatedTotal =
    Math.round(pkg.pricePerPerson * estimatedGuests * 100) / 100

  const validate = (): FieldErrors => {
    const next: FieldErrors = {}

    const eventType = values.eventType.trim()
    if (eventType.length < 2) {
      next.eventType = "Please tell us what kind of event you’re planning."
    } else if (eventType.length > 80) {
      next.eventType = "Event type must be 80 characters or fewer."
    }

    const dateError = validateEventDateInput(values.eventDate)
    if (dateError) next.eventDate = dateError

    const location = values.location.trim()
    if (location.length < 5) {
      next.location = "Please enter the event location (at least 5 characters)."
    } else if (location.length > 300) {
      next.location = "Event location must be 300 characters or fewer."
    }

    if (!values.guestCount.trim() || !Number.isFinite(parsedGuests)) {
      next.guestCount = "Enter the number of guests."
    } else if (!Number.isInteger(parsedGuests)) {
      next.guestCount = "Guest count must be a whole number."
    } else if (parsedGuests < 1) {
      next.guestCount = "Guest count must be at least 1."
    } else if (parsedGuests < pkg.minimumGuests) {
      next.guestCount = `This package requires at least ${formatNumber(pkg.minimumGuests)} guests.`
    } else if (parsedGuests > 100_000) {
      next.guestCount = "Guest count must be 100,000 or fewer."
    }

    if (values.specialInstructions.trim().length > MAX_INSTRUCTIONS) {
      next.specialInstructions = `Special instructions must be ${formatNumber(MAX_INSTRUCTIONS)} characters or fewer.`
    }

    return next
  }

  const focusFirstError = (fieldErrors: FieldErrors) => {
    const firstKey = (Object.keys(FIELD_IDS) as FieldKey[]).find(
      (key) => fieldErrors[key]
    )
    if (!firstKey) return
    const element = document.getElementById(FIELD_IDS[firstKey])
    if (element instanceof HTMLElement) element.focus()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors)
      return
    }

    setPending(true)
    setFormError(null)
    try {
      const booking = await createCustomerBooking({
        packageId: pkg.id,
        eventType: values.eventType.trim(),
        eventDate: values.eventDate,
        location: values.location.trim(),
        guestCount: Number(values.guestCount),
        specialInstructions: values.specialInstructions.trim() || undefined,
      })
      toast({
        title: "Booking request submitted",
        description: `${booking.bookingNumber} was sent to ${booking.manager.name} for review.`,
        variant: "success",
      })
      onOpenChange(false)
      onBooked?.(booking)
      router.push(customerBookingDetailsRoute(booking.id))
    } catch (error) {
      const message = getCustomerErrorMessage(error)
      setFormError(message)
      toast({
        title: "Couldn’t submit your booking request",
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
      title="Request Booking"
      description="Tell us about your event. The catering manager will review your request before it is confirmed."
      size="lg"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </AdminButton>
          <AdminButton
            type="submit"
            form={FORM_ID}
            loading={pending}
          >
            {!pending ? <Send aria-hidden="true" className="size-4" /> : null}
            {pending ? "Submitting…" : "Submit Request"}
          </AdminButton>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Package summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-admin-line bg-admin-cream/45 px-4 py-3.5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              Booking package
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-admin-ink">
              {pkg.name}
            </p>
            <p className="text-xs text-admin-muted">{pkg.category}</p>
          </div>
          <div className="text-right">
            <p className="font-display text-lg leading-none font-bold text-admin-forest">
              {formatTaka(pkg.pricePerPerson)}
            </p>
            <p className="mt-1 text-[11px] text-admin-muted">
              per person · min. {formatNumber(pkg.minimumGuests)} guests
            </p>
          </div>
        </div>

        <FormError message={formError} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Event type"
            htmlFor={FIELD_IDS.eventType}
            error={errors.eventType}
            required
          >
            <Input
              id={FIELD_IDS.eventType}
              value={values.eventType}
              onChange={(event) => updateValue("eventType", event.target.value)}
              placeholder="e.g. Wedding Reception"
              list="customer-event-type-suggestions"
              maxLength={80}
              autoComplete="off"
              disabled={pending}
              aria-invalid={errors.eventType ? true : undefined}
            />
            <datalist id="customer-event-type-suggestions">
              {EVENT_TYPE_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          </FormField>

          <FormField
            label="Event date"
            htmlFor={FIELD_IDS.eventDate}
            error={errors.eventDate}
            hint="Choose a date after today."
            required
          >
            <Input
              id={FIELD_IDS.eventDate}
              type="date"
              min={minDate}
              value={values.eventDate}
              onChange={(event) => updateValue("eventDate", event.target.value)}
              disabled={pending}
              aria-invalid={errors.eventDate ? true : undefined}
            />
          </FormField>

          <FormField
            label="Event location"
            htmlFor={FIELD_IDS.location}
            error={errors.location}
            className="sm:col-span-2"
            required
          >
            <Input
              id={FIELD_IDS.location}
              value={values.location}
              onChange={(event) => updateValue("location", event.target.value)}
              placeholder="Venue name, street, area, city"
              maxLength={300}
              autoComplete="street-address"
              disabled={pending}
              aria-invalid={errors.location ? true : undefined}
            />
          </FormField>

          <FormField
            label="Guest count"
            htmlFor={FIELD_IDS.guestCount}
            error={errors.guestCount}
            hint={`Minimum ${formatNumber(pkg.minimumGuests)} guests for this package.`}
            required
          >
            <Input
              id={FIELD_IDS.guestCount}
              type="number"
              inputMode="numeric"
              min={pkg.minimumGuests}
              max={100_000}
              step={1}
              value={values.guestCount}
              onChange={(event) => updateValue("guestCount", event.target.value)}
              disabled={pending}
              aria-invalid={errors.guestCount ? true : undefined}
            />
          </FormField>

          <div
            aria-live="polite"
            className="flex flex-col justify-center rounded-xl border border-admin-forest/15 bg-admin-forest-soft/60 px-4 py-3"
          >
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.12em] text-admin-forest uppercase">
              <CircleDollarSign aria-hidden="true" className="size-3.5" />
              Estimated total
            </p>
            <p className="mt-1 font-display text-xl leading-none font-bold text-admin-forest">
              {estimatedGuests > 0 ? formatTaka(estimatedTotal) : "—"}
            </p>
            <p className="mt-1.5 text-[11px] leading-snug text-admin-forest/80">
              {estimatedGuests > 0
                ? `${formatTaka(pkg.pricePerPerson)} × ${formatNumber(estimatedGuests)} guests. CaterPro confirms the final total on the server.`
                : "Enter a guest count to preview the estimated total."}
            </p>
          </div>

          <FormField
            label="Special instructions"
            htmlFor={FIELD_IDS.specialInstructions}
            error={errors.specialInstructions}
            hint={`Optional — dietary needs, timings or décor notes (${formatNumber(values.specialInstructions.length)}/${formatNumber(MAX_INSTRUCTIONS)}).`}
            className="sm:col-span-2"
          >
            <Textarea
              id={FIELD_IDS.specialInstructions}
              value={values.specialInstructions}
              onChange={(event) =>
                updateValue("specialInstructions", event.target.value)
              }
              placeholder="Anything the catering team should know about your event…"
              maxLength={MAX_INSTRUCTIONS}
              rows={4}
              disabled={pending}
              aria-invalid={errors.specialInstructions ? true : undefined}
            />
          </FormField>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-xl bg-admin-cream/45 px-3.5 py-2.5 text-[11px] text-admin-muted">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            No payment is due now
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UsersRound aria-hidden="true" className="size-3.5" />
            Pay in full only after the event is completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5" />
            You can cancel while the request is pending
          </span>
        </div>
      </form>
    </Modal>
  )
}
