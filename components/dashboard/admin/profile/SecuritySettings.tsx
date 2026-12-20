"use client"

import { useId, useRef, useState } from "react"
import { Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { FormError, FormField, Input } from "@/components/admin/ui/Field"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { useToast } from "@/components/admin/ui/Toast"
import { getErrorMessage } from "@/lib/admin-api"
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  getPasswordStrength,
  validateConfirmPassword,
  validateNewPassword,
  type PasswordStrengthScore,
} from "@/lib/auth-validation"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

type PasswordFieldKey = "currentPassword" | "newPassword" | "confirmPassword"

type PasswordErrors = Partial<Record<PasswordFieldKey, string>>

const FIELD_ORDER: readonly PasswordFieldKey[] = [
  "currentPassword",
  "newPassword",
  "confirmPassword",
]

const STRENGTH_STYLES: Record<
  PasswordStrengthScore,
  { bar: string; label: string }
> = {
  1: { bar: "bg-admin-danger", label: "text-[#b33838]" },
  2: { bar: "bg-admin-orange", label: "text-[#a9551c]" },
  3: { bar: "bg-[#2d5f8a]", label: "text-[#2d5f8a]" },
  4: { bar: "bg-[#116b44]", label: "text-[#116b44]" },
}

const STRENGTH_STEPS: readonly PasswordStrengthScore[] = [1, 2, 3, 4]

/**
 * Turns BetterAuth's error into a message that is safe and helpful to show.
 * BetterAuth reports a wrong current password as "Invalid password".
 */
function mapPasswordChangeError(message: string | undefined): string {
  const normalized = (message ?? "").toLowerCase()
  if (
    normalized.includes("invalid password") ||
    normalized.includes("incorrect password") ||
    normalized.includes("password is incorrect") ||
    normalized.includes("current password")
  ) {
    return "Your current password is incorrect."
  }
  if (normalized.includes("password") && normalized.includes("too long")) {
    return `New password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  }
  const trimmed = message?.trim()
  return trimmed || "We couldn’t update your password. Please try again."
}

interface PasswordControlProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "id" | "className"
  > {
  id: string
  visible: boolean
  onToggle: () => void
  /** Human description used for the show/hide button's accessible name. */
  toggleLabel: string
}

function PasswordControl({
  id,
  visible,
  onToggle,
  toggleLabel,
  disabled,
  ...props
}: PasswordControlProps) {
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? "text" : "password"}
        disabled={disabled}
        className="pr-11"
        {...props}
      />
      <button
        type="button"
        onClick={onToggle}
        disabled={disabled}
        aria-label={visible ? `Hide ${toggleLabel}` : `Show ${toggleLabel}`}
        aria-pressed={visible}
        aria-controls={id}
        title={visible ? `Hide ${toggleLabel}` : `Show ${toggleLabel}`}
        className="absolute top-1/2 right-1.5 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-admin-muted transition-colors hover:bg-admin-cream hover:text-admin-ink focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
      >
        {visible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </button>
    </div>
  )
}

export interface SecuritySettingsProps {
  className?: string
}

/**
 * Password management for the signed-in administrator. Uses the existing
 * BetterAuth `changePassword` flow (never a custom endpoint) and revokes every
 * other session when the password changes.
 */
export function SecuritySettings({ className }: SecuritySettingsProps) {
  const { toast } = useToast()
  const formId = useId()
  const fieldDomId = (key: PasswordFieldKey) => `${formId}-${key}`

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [visible, setVisible] = useState<Record<PasswordFieldKey, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // Synchronous guard so a double click or double Enter can never send twice.
  const pendingRef = useRef(false)

  const strength = getPasswordStrength(newPassword)

  function clearFieldError(key: PasswordFieldKey) {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function toggleVisibility(key: PasswordFieldKey) {
    setVisible((previous) => ({ ...previous, [key]: !previous[key] }))
  }

  function handleCurrentChange(value: string) {
    setCurrentPassword(value)
    clearFieldError("currentPassword")
    setServerError(null)
  }

  function handleNewChange(value: string) {
    setNewPassword(value)
    clearFieldError("newPassword")
    if (confirmPassword) clearFieldError("confirmPassword")
    setServerError(null)
  }

  function handleConfirmChange(value: string) {
    setConfirmPassword(value)
    clearFieldError("confirmPassword")
    setServerError(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pendingRef.current) return

    const nextErrors: PasswordErrors = {}

    if (!currentPassword) {
      nextErrors.currentPassword = "Enter your current password."
    }

    const newPasswordError = validateNewPassword(newPassword)
    if (newPasswordError) {
      nextErrors.newPassword = newPasswordError
    } else if (currentPassword && newPassword === currentPassword) {
      nextErrors.newPassword =
        "Choose a password different from your current one."
    }

    const confirmError = validateConfirmPassword(newPassword, confirmPassword)
    if (confirmError) nextErrors.confirmPassword = confirmError

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key])
    if (firstInvalid) {
      setErrors(nextErrors)
      setServerError(null)
      const target = document.getElementById(fieldDomId(firstInvalid))
      target?.focus({ preventScroll: true })
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      target?.scrollIntoView({
        block: "center",
        behavior: reduceMotion ? "auto" : "smooth",
      })
      return
    }

    setErrors({})
    setServerError(null)
    pendingRef.current = true
    setPending(true)

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })

      if (error) {
        const message = mapPasswordChangeError(error.message)
        setServerError(message)
        toast({
          title: "Couldn’t update password",
          description: message,
          variant: "error",
        })
        return
      }

      toast({
        title: "Password updated",
        description:
          "Your password has been changed and your other sessions were signed out.",
        variant: "success",
      })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setVisible({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      })
      setErrors({})
    } catch (caught) {
      const message = getErrorMessage(caught)
      setServerError(message)
      toast({
        title: "Couldn’t update password",
        description: message,
        variant: "error",
      })
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <SectionCard
      title="Security settings"
      description="Change the password you use to sign in to the admin workspace."
      icon={KeyRound}
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-admin-forest-soft px-2.5 py-1 text-[11px] font-semibold text-admin-forest ring-1 ring-admin-forest/15 ring-inset">
          <ShieldCheck aria-hidden="true" className="size-3" />
          Protected
        </span>
      }
      className={className}
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
        className="space-y-5"
        aria-busy={pending}
      >
        <FormError message={serverError} />

        <FormField
          label="Current password"
          htmlFor={fieldDomId("currentPassword")}
          error={errors.currentPassword}
          required
        >
          <PasswordControl
            id={fieldDomId("currentPassword")}
            name="current-password"
            value={currentPassword}
            visible={visible.currentPassword}
            onToggle={() => toggleVisibility("currentPassword")}
            toggleLabel="current password"
            autoComplete="current-password"
            placeholder="Enter your current password"
            aria-invalid={errors.currentPassword ? true : undefined}
            disabled={pending}
            onChange={(event) => handleCurrentChange(event.target.value)}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="New password"
            htmlFor={fieldDomId("newPassword")}
            error={errors.newPassword}
            hint={`At least ${PASSWORD_MIN_LENGTH} characters. A mix of upper and lower case letters, numbers and symbols is stronger.`}
            required
          >
            <PasswordControl
              id={fieldDomId("newPassword")}
              name="new-password"
              value={newPassword}
              visible={visible.newPassword}
              onToggle={() => toggleVisibility("newPassword")}
              toggleLabel="new password"
              autoComplete="new-password"
              placeholder="Enter a new password"
              aria-invalid={errors.newPassword ? true : undefined}
              aria-describedby={
                newPassword ? `${formId}-strength` : undefined
              }
              disabled={pending}
              onChange={(event) => handleNewChange(event.target.value)}
            />
            {strength ? (
              <div id={`${formId}-strength`} className="space-y-1.5 pt-0.5">
                <div className="flex gap-1.5" aria-hidden="true">
                  {STRENGTH_STEPS.map((step) => (
                    <span
                      key={step}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-colors",
                        step <= strength.score
                          ? STRENGTH_STYLES[strength.score].bar
                          : "bg-admin-line"
                      )}
                    />
                  ))}
                </div>
                <p
                  aria-live="polite"
                  className="text-[11px] leading-relaxed text-admin-muted"
                >
                  Password strength:{" "}
                  <span
                    className={cn(
                      "font-semibold",
                      STRENGTH_STYLES[strength.score].label
                    )}
                  >
                    {strength.label}
                  </span>
                </p>
              </div>
            ) : null}
          </FormField>

          <FormField
            label="Confirm new password"
            htmlFor={fieldDomId("confirmPassword")}
            error={errors.confirmPassword}
            hint="Re-enter the new password to confirm it."
            required
          >
            <PasswordControl
              id={fieldDomId("confirmPassword")}
              name="confirm-password"
              value={confirmPassword}
              visible={visible.confirmPassword}
              onToggle={() => toggleVisibility("confirmPassword")}
              toggleLabel="confirm new password"
              autoComplete="new-password"
              placeholder="Repeat the new password"
              aria-invalid={errors.confirmPassword ? true : undefined}
              disabled={pending}
              onChange={(event) => handleConfirmChange(event.target.value)}
            />
          </FormField>
        </div>

        <InfoNotice
          icon={<ShieldCheck aria-hidden="true" className="size-4" />}
        >
          For your security, changing your password signs out every other device
          that is currently signed in to this account. Your password is handled
          by BetterAuth and is never stored or shown in plain text.
        </InfoNotice>

        <div className="flex flex-col-reverse gap-3 border-t border-admin-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] leading-relaxed text-admin-muted">
            You’ll stay signed in on this device after the change.
          </p>
          <AdminButton
            type="submit"
            loading={pending}
            disabled={pending}
            className="w-full sm:w-auto"
          >
            {pending ? null : <KeyRound aria-hidden="true" className="size-4" />}
            {pending ? "Updating password…" : "Update password"}
          </AdminButton>
        </div>
      </form>
    </SectionCard>
  )
}
