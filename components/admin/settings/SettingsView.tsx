"use client"

import { useId, useState } from "react"
import Link from "next/link"
import {
  Info,
  KeyRound,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react"

import { adminRoutes } from "@/constants/admin"
import { useAdminLogout } from "@/hooks/use-admin-logout"
import { getErrorMessage } from "@/lib/admin-api"
import { getRoleLabel } from "@/lib/admin-format"
import {
  validateConfirmPassword,
  validateNewPassword,
} from "@/lib/auth-validation"
import { authClient } from "@/lib/auth-client"

import { Avatar } from "../ui/Avatar"
import { AdminButton, adminButtonVariants } from "../ui/Button"
import { FormError, FormField, Input } from "../ui/Field"
import { InfoNotice } from "../ui/FilterBar"
import { useAdminUser } from "../ui/AdminUserContext"
import { PageHeader } from "../ui/PageHeader"
import { SectionCard } from "../ui/SectionCard"
import { StatusBadge } from "../ui/StatusBadge"
import { useToast } from "../ui/Toast"

function ChangePasswordCard() {
  const { toast } = useToast()
  const formId = useId()
  const fieldId = (key: string) => `${formId}-${key}`

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function clearFieldError(key: string) {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const nextErrors: Record<string, string | undefined> = {}

    if (!currentPassword) {
      nextErrors.currentPassword = "Enter your current password."
    }

    const newPasswordError = validateNewPassword(newPassword)
    if (newPasswordError) {
      nextErrors.newPassword = newPasswordError
    } else if (newPassword === currentPassword) {
      nextErrors.newPassword =
        "Choose a password different from your current one."
    }

    const confirmError = validateConfirmPassword(newPassword, confirmPassword)
    if (confirmError) nextErrors.confirmPassword = confirmError

    const firstErrorKey = Object.keys(nextErrors).find(
      (key) => nextErrors[key]
    )
    if (firstErrorKey) {
      setErrors(nextErrors)
      setServerError(null)
      const target = document.getElementById(fieldId(firstErrorKey))
      target?.focus()
      target?.scrollIntoView({ block: "center", behavior: "smooth" })
      return
    }

    setErrors({})
    setServerError(null)
    setPending(true)
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })

      if (error) {
        setServerError(
          error.message || "We couldn’t update your password. Please try again."
        )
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
      setErrors({})
    } catch (caught) {
      setServerError(getErrorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <SectionCard
      title="Change password"
      description="Update the password you use to sign in to the CaterPro admin workspace."
      icon={KeyRound}
    >
      <form
        id={formId}
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="space-y-5"
      >
        <FormError message={serverError} />

        <FormField
          label="Current password"
          htmlFor={fieldId("currentPassword")}
          error={errors.currentPassword}
          required
        >
          <Input
            id={fieldId("currentPassword")}
            type="password"
            value={currentPassword}
            autoComplete="current-password"
            placeholder="Enter your current password"
            aria-invalid={errors.currentPassword ? true : undefined}
            disabled={pending}
            onChange={(event) => {
              setCurrentPassword(event.target.value)
              clearFieldError("currentPassword")
            }}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="New password"
            htmlFor={fieldId("newPassword")}
            error={errors.newPassword}
            hint="At least 8 characters. Use a password you don’t use elsewhere."
            required
          >
            <Input
              id={fieldId("newPassword")}
              type="password"
              value={newPassword}
              autoComplete="new-password"
              placeholder="Enter a new password"
              aria-invalid={errors.newPassword ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setNewPassword(event.target.value)
                clearFieldError("newPassword")
              }}
            />
          </FormField>

          <FormField
            label="Confirm new password"
            htmlFor={fieldId("confirmPassword")}
            error={errors.confirmPassword}
            required
          >
            <Input
              id={fieldId("confirmPassword")}
              type="password"
              value={confirmPassword}
              autoComplete="new-password"
              placeholder="Repeat the new password"
              aria-invalid={errors.confirmPassword ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                clearFieldError("confirmPassword")
              }}
            />
          </FormField>
        </div>

        <InfoNotice icon={<ShieldCheck aria-hidden="true" className="size-4" />}>
          For your security, changing your password signs out every other
          device that is currently signed in to this account.
        </InfoNotice>

        <div className="flex justify-end border-t border-admin-line pt-4">
          <AdminButton type="submit" loading={pending}>
            <Save aria-hidden="true" className="size-4" />
            Update password
          </AdminButton>
        </div>
      </form>
    </SectionCard>
  )
}

/**
 * Workspace settings (`/dashboard/admin/settings`): account identity, session
 * controls and password management. Only features the backend actually
 * supports are offered here.
 */
export function SettingsView() {
  const user = useAdminUser()
  const { logout, pending: logoutPending } = useAdminLogout()

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Manage your administrator account, session and sign-in security."
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5">
          <SectionCard
            title="Account"
            description="Your signed-in administrator identity."
            icon={UserRound}
          >
            <div className="flex items-start gap-3.5">
              <Avatar name={user.name} image={user.image} size="xl" />
              <div className="min-w-0">
                <p className="font-display text-lg leading-snug font-semibold break-words text-admin-ink">
                  {user.name}
                </p>
                <p className="mt-0.5 flex items-start gap-1.5 text-xs break-all text-admin-muted">
                  <Mail
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  {user.email}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <StatusBadge tone="forest" dot>
                    {getRoleLabel(user.role)}
                  </StatusBadge>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-admin-muted">
              Your name, photo, phone number and address are edited on your
              profile. Your email address is tied to your sign-in account.
            </p>

            <Link
              href={adminRoutes.profile}
              className={adminButtonVariants({
                variant: "secondary",
                size: "sm",
                className: "mt-4 w-full",
              })}
            >
              <UserRound aria-hidden="true" className="size-3.5" />
              Edit profile
            </Link>
          </SectionCard>

          <SectionCard
            title="Session"
            description="Sign out of this admin workspace on this device."
            icon={LogOut}
          >
            <p className="text-xs leading-relaxed text-admin-muted">
              Signed in as{" "}
              <span className="font-semibold break-all text-admin-ink">
                {user.email}
              </span>
              . Signing out ends this session and returns you to the login page.
            </p>
            <InfoNotice
              className="mt-4"
              icon={<Info aria-hidden="true" className="size-4" />}
            >
              Role changes and account activation are handled by another
              administrator — they can’t be changed from this page.
            </InfoNotice>
            <AdminButton
              variant="danger-soft"
              className="mt-4 w-full"
              loading={logoutPending}
              onClick={() => void logout()}
            >
              <LogOut aria-hidden="true" className="size-4" />
              Sign out
            </AdminButton>
          </SectionCard>
        </div>

        <div className="xl:col-span-2">
          <ChangePasswordCard />
        </div>
      </div>
    </div>
  )
}
