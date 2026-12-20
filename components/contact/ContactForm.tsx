"use client"

import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react"

import { submitContactInquiry, ContactApiError } from "@/lib/contact-api"
import type { ContactInquiryPayload } from "@/types/contact"

type ContactField = keyof ContactInquiryPayload
type ContactFieldErrors = Partial<Record<ContactField, string>>

const EMPTY_VALUES: ContactInquiryPayload = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_PATTERN = /^\+?[0-9][0-9\s().-]*$/

function validate(values: ContactInquiryPayload): ContactFieldErrors {
  const errors: ContactFieldErrors = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const phone = values.phone.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!name) errors.name = "Please enter your full name."
  else if (name.length < 2 || name.length > 120) {
    errors.name = "Name must be between 2 and 120 characters."
  }

  if (!email) errors.email = "Please enter your email address."
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address."
  }

  if (phone) {
    const digits = phone.replace(/\D/g, "")
    if (
      !PHONE_PATTERN.test(phone) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      errors.phone = "Enter a valid phone number, or leave this field blank."
    }
  }

  if (!subject) errors.subject = "Please enter a subject."
  else if (subject.length < 3 || subject.length > 160) {
    errors.subject = "Subject must be between 3 and 160 characters."
  }

  if (!message) errors.message = "Please enter a message."
  else if (message.length < 10 || message.length > 5000) {
    errors.message = "Message must be between 10 and 5,000 characters."
  }

  return errors
}

const fieldClassName =
  "mt-1.5 min-h-12 w-full rounded-xl border border-brand-border bg-white px-4 py-3 text-base text-brand-ink outline-none transition-[border-color,box-shadow] placeholder:text-brand-muted/80 focus-visible:border-brand-green/50 focus-visible:ring-2 focus-visible:ring-brand-green/15 aria-invalid:border-brand-terracotta aria-invalid:focus-visible:ring-brand-terracotta/15 disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <p
      id={id}
      className="mt-1.5 flex items-start gap-1.5 text-sm text-brand-terracotta-dark"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{message}</span>
    </p>
  )
}

export function ContactForm() {
  const [values, setValues] = useState<ContactInquiryPayload>(EMPTY_VALUES)
  const [errors, setErrors] = useState<ContactFieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{
    type: "success" | "error"
    message: string
  } | null>(null)

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const subjectRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const updateField = (
    field: ContactField,
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setValues((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
    setFeedback(null)
  }

  const focusFirstInvalidField = (fieldErrors: ContactFieldErrors) => {
    if (fieldErrors.name) nameRef.current?.focus()
    else if (fieldErrors.email) emailRef.current?.focus()
    else if (fieldErrors.phone) phoneRef.current?.focus()
    else if (fieldErrors.subject) subjectRef.current?.focus()
    else if (fieldErrors.message) messageRef.current?.focus()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting) return

    const fieldErrors = validate(values)
    setErrors(fieldErrors)
    setFeedback(null)

    if (Object.keys(fieldErrors).length > 0) {
      focusFirstInvalidField(fieldErrors)
      return
    }

    setSubmitting(true)

    try {
      await submitContactInquiry({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      })
      setValues(EMPTY_VALUES)
      setErrors({})
      setFeedback({
        type: "success",
        message:
          "Your message has been received and saved. Email follow-up is not configured, so no email was sent.",
      })
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof ContactApiError
            ? error.message
            : "Your message could not be submitted. Please try again.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact-form"
      aria-labelledby="contact-form-heading"
      className="scroll-mt-24 py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 sm:px-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14 lg:px-7 xl:px-8">
        <div className="reveal-on-scroll">
          <p className="text-xs font-bold tracking-[0.18em] text-brand-terracotta-dark uppercase">
            Contact CaterPro
          </p>
          <h2
            id="contact-form-heading"
            className="mt-3 font-display text-[1.9rem] leading-tight font-bold text-brand-green text-balance sm:text-[2.25rem]"
          >
            Tell us how we can help
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-brand-muted">
            Share a few details about your question. Your inquiry will be saved
            in CaterPro; it will not be sent as an email.
          </p>
          <p className="mt-5 rounded-xl border border-brand-border bg-white/75 px-4 py-3 text-sm leading-relaxed text-brand-muted">
            For a booking question, include your booking number and the email
            address used for the request.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          aria-busy={submitting}
          className="reveal-on-scroll rounded-[1.75rem] border border-brand-border/80 bg-white p-5 shadow-[0_24px_50px_-36px_rgba(23,63,53,0.5)] sm:p-7 lg:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="text-sm font-semibold text-brand-ink"
              >
                Full Name <span aria-hidden="true" className="text-brand-terracotta">*</span>
              </label>
              <input
                ref={nameRef}
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={120}
                value={values.name}
                onChange={(event) => updateField("name", event)}
                disabled={submitting}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                className={fieldClassName}
              />
              <FieldError id="contact-name-error" message={errors.name} />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="text-sm font-semibold text-brand-ink"
              >
                Email Address <span aria-hidden="true" className="text-brand-terracotta">*</span>
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                required
                maxLength={254}
                value={values.email}
                onChange={(event) => updateField("email", event)}
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                className={fieldClassName}
              />
              <FieldError id="contact-email-error" message={errors.email} />
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="text-sm font-semibold text-brand-ink"
              >
                Phone Number <span className="font-normal text-brand-muted">(optional)</span>
              </label>
              <input
                ref={phoneRef}
                id="contact-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={40}
                value={values.phone}
                onChange={(event) => updateField("phone", event)}
                disabled={submitting}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "contact-phone-error" : undefined}
                className={fieldClassName}
              />
              <FieldError id="contact-phone-error" message={errors.phone} />
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="text-sm font-semibold text-brand-ink"
              >
                Subject <span aria-hidden="true" className="text-brand-terracotta">*</span>
              </label>
              <input
                ref={subjectRef}
                id="contact-subject"
                name="subject"
                type="text"
                required
                minLength={3}
                maxLength={160}
                value={values.subject}
                onChange={(event) => updateField("subject", event)}
                disabled={submitting}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                className={fieldClassName}
              />
              <FieldError id="contact-subject-error" message={errors.subject} />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="contact-message"
                className="text-sm font-semibold text-brand-ink"
              >
                Message <span aria-hidden="true" className="text-brand-terracotta">*</span>
              </label>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                value={values.message}
                onChange={(event) => updateField("message", event)}
                disabled={submitting}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message ? "contact-message-error" : undefined
                }
                className={`${fieldClassName} min-h-36 resize-y`}
              />
              <FieldError id="contact-message-error" message={errors.message} />
            </div>
          </div>

          {feedback && (
            <p
              role={feedback.type === "error" ? "alert" : "status"}
              aria-live={feedback.type === "error" ? "assertive" : "polite"}
              className={`mt-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                feedback.type === "success"
                  ? "border-brand-green/20 bg-brand-green/5 text-brand-green"
                  : "border-brand-terracotta/25 bg-brand-terracotta/5 text-brand-terracotta-dark"
              }`}
            >
              {feedback.type === "success" ? (
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              ) : (
                <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              )}
              {feedback.message}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-green px-6 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)] outline-none transition-[background-color,transform] duration-200 hover:bg-brand-green-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green active:translate-y-px disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none sm:w-auto"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                Sending…
              </>
            ) : (
              <>
                Send Message
                <Send
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  )
}
