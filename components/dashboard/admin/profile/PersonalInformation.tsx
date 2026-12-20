"use client"

import { useEffect } from "react"
import { LockKeyhole, Pencil, Save, Undo2, UserRound } from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { FormError, FormField, Input, Textarea } from "@/components/admin/ui/Field"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { cn } from "@/lib/utils"
import type { AdminProfile } from "@/types/admin"

import { ProfileImageUpload } from "./ProfileImageUpload"

export interface PersonalInformationDraft {
  name: string
  phone: string
  address: string
  image: string | null
}

export type PersonalInformationField = "name" | "phone" | "address"

export type PersonalInformationErrors = Partial<
  Record<PersonalInformationField | "image", string>
>

/** Stable element ids so validation can move focus to the first invalid field. */
export const PROFILE_FIELD_IDS: Record<PersonalInformationField, string> = {
  name: "profile-full-name",
  phone: "profile-phone",
  address: "profile-address",
}

const EMAIL_FIELD_ID = "profile-email-address"

export interface PersonalInformationProps {
  profile: AdminProfile
  editing: boolean
  draft: PersonalInformationDraft
  errors?: PersonalInformationErrors
  saving?: boolean
  imageBusy?: boolean
  dirty?: boolean
  serverError?: string | null
  onFieldChange: (field: PersonalInformationField, value: string) => void
  onImageChange: (value: string | null) => void
  onImageBusyChange?: (busy: boolean) => void
  onSubmit: () => void
  onCancel: () => void
  onEdit?: () => void
  className?: string
}

/**
 * Personal details card. In view mode it presents the saved information as
 * clean read-only details; in edit mode it becomes the validated profile form
 * (photo picker, name, read-only email, phone and address).
 */
export function PersonalInformation({
  profile,
  editing,
  draft,
  errors = {},
  saving = false,
  imageBusy = false,
  dirty = false,
  serverError = null,
  onFieldChange,
  onImageChange,
  onImageBusyChange,
  onSubmit,
  onCancel,
  onEdit,
  className,
}: PersonalInformationProps) {
  useEffect(() => {
    if (!editing) return

    const frame = window.requestAnimationFrame(() => {
      const input = document.getElementById(PROFILE_FIELD_IDS.name)
      if (!(input instanceof HTMLInputElement)) return

      input.focus({ preventScroll: true })
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      input.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [editing])

  const action = editing ? (
    dirty ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-orange-soft px-2.5 py-1 text-[11px] font-semibold text-[#a9551c] ring-1 ring-[#f1cdae] ring-inset">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-admin-orange" />
        Unsaved changes
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-forest-soft px-2.5 py-1 text-[11px] font-semibold text-admin-forest ring-1 ring-admin-forest/15 ring-inset">
        Editing
      </span>
    )
  ) : onEdit ? (
    <AdminButton variant="secondary" size="sm" onClick={onEdit}>
      <Pencil aria-hidden="true" className="size-3.5" />
      Edit
    </AdminButton>
  ) : undefined

  return (
    <SectionCard
      title="Personal information"
      description="Your name, contact details and profile photo."
      icon={UserRound}
      action={action}
      className={cn(editing && "ring-1 ring-admin-forest/10", className)}
    >
      {editing ? (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit()
          }}
          className="space-y-5"
        >
          <FormError message={serverError} />

          <div className="space-y-1.5">
            <span className="flex items-center gap-1 text-xs font-semibold tracking-wide text-admin-ink">
              Profile image
            </span>
            <ProfileImageUpload
              name={draft.name}
              value={draft.image}
              disabled={saving}
              error={errors.image}
              onChange={onImageChange}
              onPendingChange={onImageBusyChange}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Full name"
              htmlFor={PROFILE_FIELD_IDS.name}
              error={errors.name}
              hint="Shown in the header, sidebar and activity records."
              required
            >
              <Input
                id={PROFILE_FIELD_IDS.name}
                name="name"
                value={draft.name}
                maxLength={120}
                autoComplete="name"
                placeholder="Your full name"
                required
                aria-invalid={errors.name ? true : undefined}
                disabled={saving}
                onChange={(event) => onFieldChange("name", event.target.value)}
              />
            </FormField>

            <FormField
              label="Email address"
              htmlFor={EMAIL_FIELD_ID}
              hint="Tied to your sign-in account and can’t be changed here."
            >
              <div className="relative">
                <Input
                  id={EMAIL_FIELD_ID}
                  name="email"
                  value={profile.email}
                  type="email"
                  autoComplete="email"
                  readOnly
                  disabled
                  className="pr-10"
                />
                <LockKeyhole
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-admin-muted"
                />
              </div>
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Phone number"
              htmlFor={PROFILE_FIELD_IDS.phone}
              error={errors.phone}
              hint="Optional. Include the country code if you work across regions."
            >
              <Input
                id={PROFILE_FIELD_IDS.phone}
                name="phone"
                value={draft.phone}
                maxLength={40}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+880 1XXX-XXXXXX"
                aria-invalid={errors.phone ? true : undefined}
                disabled={saving}
                onChange={(event) => onFieldChange("phone", event.target.value)}
              />
            </FormField>

            <FormField
              label="Account role"
              htmlFor="profile-account-role"
              hint="Roles are read-only and assigned by another administrator."
            >
              <div
                id="profile-account-role"
                className="flex h-10 items-center gap-2 rounded-xl border border-admin-line bg-admin-cream/45 px-3.5 text-sm font-medium text-admin-muted"
              >
                <LockKeyhole aria-hidden="true" className="size-3.5 shrink-0" />
                <span>Administrator — read-only</span>
              </div>
            </FormField>
          </div>

          <FormField
            label="Address"
            htmlFor={PROFILE_FIELD_IDS.address}
            error={errors.address}
            hint="Optional. Up to 300 characters."
          >
            <Textarea
              id={PROFILE_FIELD_IDS.address}
              name="address"
              value={draft.address}
              rows={3}
              maxLength={300}
              autoComplete="street-address"
              placeholder="Your contact address"
              aria-invalid={errors.address ? true : undefined}
              disabled={saving}
              onChange={(event) => onFieldChange("address", event.target.value)}
            />
          </FormField>

          <div className="flex flex-col-reverse gap-3 border-t border-admin-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-relaxed text-admin-muted">
              {dirty
                ? "You have unsaved changes. Cancel will ask before discarding them."
                : "Update any field to enable saving."}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <AdminButton
                variant="secondary"
                disabled={saving}
                onClick={onCancel}
                className="w-full sm:w-auto"
              >
                <Undo2 aria-hidden="true" className="size-4" />
                Cancel
              </AdminButton>
              <AdminButton
                type="submit"
                loading={saving}
                disabled={saving || imageBusy || !dirty}
                className="w-full sm:w-auto"
              >
                {saving ? null : <Save aria-hidden="true" className="size-4" />}
                {saving ? "Saving…" : "Save Changes"}
              </AdminButton>
            </div>
          </div>
        </form>
      ) : (
        <DetailGrid>
          <DetailItem label="Full name">{profile.name}</DetailItem>
          <DetailItem label="Email address">
            <span className="break-all">{profile.email}</span>
            <span className="mt-1 flex items-center gap-1 text-[11px] text-admin-muted">
              <LockKeyhole aria-hidden="true" className="size-3 shrink-0" />
              Managed by your sign-in account
            </span>
          </DetailItem>
          <DetailItem label="Phone number">
            {profile.phone?.trim() ? (
              <span className="break-words">{profile.phone}</span>
            ) : (
              <DetailEmpty />
            )}
          </DetailItem>
          <DetailItem label="Profile photo">
            <span className="flex items-center gap-2.5">
              <Avatar name={profile.name} image={profile.image} size="sm" />
              <span className="text-[13px]">
                {profile.image ? "Custom photo added" : "Using initials avatar"}
              </span>
            </span>
          </DetailItem>
          <DetailItem label="Address" full>
            {profile.address?.trim() ? (
              <span className="whitespace-pre-line">{profile.address}</span>
            ) : (
              <DetailEmpty />
            )}
          </DetailItem>
        </DetailGrid>
      )}
    </SectionCard>
  )
}
