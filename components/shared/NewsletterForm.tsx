"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react"

import { cn } from "@/lib/utils"

type NewsletterStatus = "idle" | "submitting" | "success" | "error"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const STATUS_ID = "newsletter-status"

export interface NewsletterFormProps {
  className?: string
}

/**
 * Footer newsletter form — UI only.
 *
 * Validates the email locally, shows a loading state and then gives feedback.
 * Nothing is sent anywhere and no subscription is stored: the success message
 * says so explicitly. When a newsletter endpoint exists, replace the timeout
 * in `handleSubmit` with that request and surface real errors instead.
 */
export function NewsletterForm({ className }: NewsletterFormProps) {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<NewsletterStatus>("idle")
  const [message, setMessage] = useState("")
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const showError = (errorMessage: string) => {
    setStatus("error")
    setMessage(errorMessage)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (status === "submitting") return

    const value = email.trim()

    if (!value) {
      showError("Please enter your email address.")
      return
    }

    if (!EMAIL_PATTERN.test(value)) {
      showError("Please enter a valid email address.")
      return
    }

    setStatus("submitting")
    setMessage("")

    // UI-only stand-in for the future newsletter request (no API call is made).
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null
      setStatus("success")
      setMessage(
        "Thanks! Newsletter signup isn't connected yet — nothing was saved or sent."
      )
    }, 900)
  }

  const handleChange = (value: string) => {
    setEmail(value)

    if (status === "error" || status === "success") {
      setStatus("idle")
      setMessage("")
    }
  }

  const isSubmitting = status === "submitting"
  const hasError = status === "error"
  const hasSuccess = status === "success"

  return (
    <div className={className}>
      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
        className={cn(
          // Stacked on mobile, inline on tablet, stacked again in the narrow
          // 5-column desktop column, inline once there is room at xl.
          "grid grid-cols-1 gap-2.5",
          "sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-2"
        )}
      >
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(event) => handleChange(event.target.value)}
          disabled={isSubmitting}
          aria-invalid={hasError}
          aria-describedby={STATUS_ID}
          className={cn(
            "h-11 w-full min-w-0 rounded-lg border border-transparent bg-white px-3.5",
            "text-base text-brand-ink transition-[border-color,box-shadow] duration-200 outline-none sm:text-sm",
            "placeholder:text-brand-muted",
            "focus-visible:border-brand-terracotta-light focus-visible:ring-2 focus-visible:ring-brand-terracotta-light/70",
            "aria-invalid:border-brand-danger-light aria-invalid:focus-visible:border-brand-danger-light",
            "disabled:opacity-70"
          )}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "inline-flex h-11 min-w-28 shrink-0 cursor-pointer items-center justify-center rounded-lg px-5",
            "bg-brand-terracotta text-sm font-semibold text-white",
            "shadow-[0_10px_20px_-10px_rgba(0,0,0,0.55)] transition-colors duration-200",
            "hover:bg-brand-terracotta-dark active:translate-y-px",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-terracotta-light",
            "disabled:cursor-wait disabled:opacity-90 disabled:active:translate-y-0",
            "motion-reduce:transition-none"
          )}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
              <span className="sr-only">Subscribing…</span>
            </>
          ) : (
            "Subscribe"
          )}
        </button>
      </form>

      {/*
        Always rendered so `aria-describedby` stays valid and the footer does
        not jump when feedback appears.
      */}
      <div
        id={STATUS_ID}
        role="status"
        aria-live="polite"
        className="mt-3 min-h-5 text-[13px] leading-snug"
      >
        {message && (
          <p
            className={cn(
              "flex items-start gap-1.5",
              hasError && "text-brand-danger-light",
              hasSuccess && "text-brand-success-light"
            )}
          >
            {hasError ? (
              <CircleAlert
                aria-hidden="true"
                className="mt-px size-4 shrink-0"
              />
            ) : (
              <CircleCheck
                aria-hidden="true"
                className="mt-px size-4 shrink-0"
              />
            )}
            <span>{message}</span>
          </p>
        )}
      </div>
    </div>
  )
}
