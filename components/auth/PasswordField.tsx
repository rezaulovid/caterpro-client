"use client"

import type { ChangeEvent, RefObject } from "react"
import { CircleAlert, Eye, EyeOff, LockKeyhole } from "lucide-react"

import {
  authFieldClassName,
  authFieldErrorClassName,
  authLabelClassName,
} from "@/components/auth/form-styles"
import { cn } from "@/lib/utils"

export interface PasswordFieldProps {
  id: string
  name: string
  label: string
  value: string
  placeholder: string
  autoComplete: string
  inputRef?: RefObject<HTMLInputElement | null>
  error?: string
  disabled?: boolean
  /** Extra element ids (e.g. a strength meter) referenced by `aria-describedby`. */
  describedBy?: string
  showPassword: boolean
  onToggleVisibility: () => void
  showLabel: string
  hideLabel: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onBlur?: () => void
}

/**
 * Brand-styled password input shared by the login and registration forms:
 * leading lock icon, accessible show/hide toggle and inline error message.
 */
export function PasswordField({
  id,
  name,
  label,
  value,
  placeholder,
  autoComplete,
  inputRef,
  error,
  disabled = false,
  describedBy,
  showPassword,
  onToggleVisibility,
  showLabel,
  hideLabel,
  onChange,
  onBlur,
}: PasswordFieldProps) {
  const errorId = `${id}-error`
  const ariaDescribedBy =
    [error ? errorId : null, describedBy].filter(Boolean).join(" ") || undefined

  return (
    <div>
      <label htmlFor={id} className={authLabelClassName}>
        {label}
      </label>
      <div className="relative">
        <LockKeyhole
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
        />
        <input
          ref={inputRef}
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={ariaDescribedBy}
          className={cn(authFieldClassName, "pr-12 pl-11")}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          disabled={disabled}
          aria-label={showPassword ? hideLabel : showLabel}
          aria-pressed={showPassword}
          aria-controls={id}
          title={showPassword ? hideLabel : showLabel}
          className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition-colors duration-200 hover:bg-brand-green/10 hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-green disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
        >
          {showPassword ? (
            <EyeOff aria-hidden="true" className="size-[18px]" />
          ) : (
            <Eye aria-hidden="true" className="size-[18px]" />
          )}
        </button>
      </div>
      {error && (
        <p id={errorId} className={authFieldErrorClassName}>
          <CircleAlert
            aria-hidden="true"
            className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
          />
          <span>{error}</span>
        </p>
      )}
    </div>
  )
}
