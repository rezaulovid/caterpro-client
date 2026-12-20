"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Camera,
  Info,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Undo2,
  UserRound,
} from "lucide-react"

import { getRoleTone, adminRoutes } from "@/constants/admin"
import { useAdminAction, useAdminQuery } from "@/hooks/use-admin-api"
import { getRoleLabel } from "@/lib/admin-format"
import { validateFullName } from "@/lib/auth-validation"
import { updateAdminProfile } from "@/services/admin/admin.service"
import type { AdminProfile, AdminProfileInput } from "@/types/admin"

import { Avatar } from "../ui/Avatar"
import { AdminButton } from "../ui/Button"
import { FormError, FormField, Input, Textarea } from "../ui/Field"
import { InfoNotice } from "../ui/FilterBar"
import { PageHeader } from "../ui/PageHeader"
import { SectionCard } from "../ui/SectionCard"
import { ErrorState, Skeleton } from "../ui/States"
import { StatusBadge } from "../ui/StatusBadge"
import { useToast } from "../ui/Toast"

function isValidOptionalImage(value: string): boolean {
  return (
    value.length === 0 ||
    (value.length <= 2048 &&
      (value.startsWith("/") || /^https?:\/\//i.test(value)))
  )
}

function ProfileSkeleton() {
  return (
    <div
      className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]"
      aria-busy="true"
    >
      <Skeleton className="h-[420px] rounded-2xl" />
      <Skeleton className="h-[520px] rounded-2xl" />
      <span className="sr-only">Loading your profile…</span>
    </div>
  )
}

interface ProfileFormProps {
  profile: AdminProfile
  onSaved: (updated: AdminProfile) => void
}

/**
 * Editable administrator details. Mounted keyed by profile id so the local
 * form state always starts from the record fetched for this admin, without a
 * prop-to-state synchronisation effect.
 */
function ProfileForm({ profile, onSaved }: ProfileFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { pending, error: serverError, run, clearError } = useAdminAction()
  const formId = useId()
  const fieldId = (key: string) => `${formId}-${key}`

  const [name, setName] = useState(profile.name)
  const [image, setImage] = useState(profile.image ?? "")
  const [phone, setPhone] = useState(profile.phone ?? "")
  const [address, setAddress] = useState(profile.address ?? "")
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})

  const previewName = name.trim() || profile.name
  const previewImage = image.trim() || null

  function clearFieldError(key: string) {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function resetForm() {
    setName(profile.name)
    setImage(profile.image ?? "")
    setPhone(profile.phone ?? "")
    setAddress(profile.address ?? "")
    setErrors({})
    clearError()
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const nextErrors: Record<string, string | undefined> = {}

    const nameError = validateFullName(name)
    if (nameError) nextErrors.name = nameError

    const trimmedImage = image.trim()
    if (!isValidOptionalImage(trimmedImage)) {
      nextErrors.image =
        "Enter a valid image URL (https://…), a path starting with /, or leave this blank. Images can be at most 2048 characters."
    }

    const trimmedPhone = phone.trim()
    if (trimmedPhone.length > 40) {
      nextErrors.phone = "Phone number must be 40 characters or fewer."
    }

    const trimmedAddress = address.trim()
    if (trimmedAddress.length > 300) {
      nextErrors.address = "Address must be 300 characters or fewer."
    }

    const firstErrorKey = Object.keys(nextErrors).find(
      (key) => nextErrors[key]
    )
    if (firstErrorKey) {
      setErrors(nextErrors)
      const target = document.getElementById(fieldId(firstErrorKey))
      target?.focus()
      target?.scrollIntoView({ block: "center", behavior: "smooth" })
      return
    }

    const payload: AdminProfileInput = {
      name: name.trim(),
      image: trimmedImage,
      phone: trimmedPhone,
      address: trimmedAddress,
    }

    const updated = await run(() => updateAdminProfile(payload))
    if (!updated) return

    toast({
      title: "Profile updated",
      description: "Your administrator details have been saved.",
      variant: "success",
    })
    onSaved(updated)
    setName(updated.name)
    setImage(updated.image ?? "")
    setPhone(updated.phone ?? "")
    setAddress(updated.address ?? "")
    setErrors({})
    // Refresh server-rendered shells so the header and sidebar show the new name/photo.
    router.refresh()
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      <SectionCard
        className="overflow-hidden"
        bodyClassName="p-0"
      >
        <div className="h-24 bg-admin-forest" aria-hidden="true" />
        <div className="-mt-10 px-5 pb-5 sm:px-6">
          <div className="flex items-end justify-between gap-3">
            <Avatar
              name={previewName}
              image={previewImage}
              size="xl"
              className="ring-4 ring-admin-ivory"
            />
            <StatusBadge tone={profile.isActive ? "success" : "neutral"} dot>
              {profile.isActive ? "Active" : "Inactive"}
            </StatusBadge>
          </div>
          <h2 className="mt-3 font-display text-xl leading-snug font-semibold break-words text-admin-ink">
            {previewName}
          </h2>
          <p className="mt-0.5 text-xs break-all text-admin-muted">
            {profile.email}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <StatusBadge tone={getRoleTone(profile.role)}>
              {getRoleLabel(profile.role)}
            </StatusBadge>
            <span className="inline-flex items-center gap-1 rounded-full bg-admin-cream px-2.5 py-1 text-[11px] font-semibold text-admin-muted ring-1 ring-admin-line ring-inset">
              <ShieldCheck aria-hidden="true" className="size-3" />
              Administrator access
            </span>
          </div>

          <dl className="mt-5 space-y-3 border-t border-admin-line pt-4 text-[13px]">
            <div className="flex items-start gap-2.5">
              <Mail
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-admin-muted"
              />
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                  Email
                </dt>
                <dd className="mt-0.5 break-all text-admin-ink">
                  {profile.email}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-admin-muted"
              />
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                  Phone
                </dt>
                <dd className="mt-0.5 break-words text-admin-ink">
                  {phone.trim() || (
                    <span className="text-admin-muted">Not provided</span>
                  )}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-admin-muted"
              />
              <div className="min-w-0">
                <dt className="text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
                  Address
                </dt>
                <dd className="mt-0.5 whitespace-pre-line break-words text-admin-ink">
                  {address.trim() || (
                    <span className="text-admin-muted">Not provided</span>
                  )}
                </dd>
              </div>
            </div>
          </dl>

          <p className="mt-5 flex items-start gap-2 rounded-xl border border-admin-line bg-admin-cream/40 px-3 py-2.5 text-[11px] leading-relaxed text-admin-muted">
            <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Your role and account status can only be changed by another
              administrator.
            </span>
          </p>
        </div>
      </SectionCard>

      <SectionCard
        title="Account details"
        description="These details identify you across the CaterPro admin workspace."
        icon={UserRound}
      >
        <form
          id={formId}
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          className="space-y-5"
        >
          <FormError message={serverError} />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Full name"
              htmlFor={fieldId("name")}
              error={errors.name}
              hint="Shown in the header, sidebar and activity records."
              required
            >
              <Input
                id={fieldId("name")}
                value={name}
                maxLength={120}
                autoComplete="name"
                placeholder="Your full name"
                aria-invalid={errors.name ? true : undefined}
                disabled={pending}
                onChange={(event) => {
                  setName(event.target.value)
                  clearFieldError("name")
                }}
              />
            </FormField>

            <FormField
              label="Email address"
              htmlFor={fieldId("email")}
              hint="Managed by your sign-in account and can’t be changed here."
            >
              <Input
                id={fieldId("email")}
                value={profile.email}
                type="email"
                autoComplete="email"
                disabled
                readOnly
              />
            </FormField>
          </div>

          <FormField
            label="Profile photo URL"
            htmlFor={fieldId("image")}
            error={errors.image}
            hint="Paste an https:// image URL or a site path starting with /. Leave blank to use your initials."
          >
            <div className="flex items-start gap-3">
              <Avatar
                name={previewName}
                image={previewImage}
                size="lg"
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <Input
                  id={fieldId("image")}
                  value={image}
                  maxLength={2048}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="https://… or /images/…"
                  aria-invalid={errors.image ? true : undefined}
                  disabled={pending}
                  onChange={(event) => {
                    setImage(event.target.value)
                    clearFieldError("image")
                  }}
                />
                <p className="mt-1.5 flex items-center gap-1 text-[11px] text-admin-muted">
                  <Camera aria-hidden="true" className="size-3" />
                  The preview updates as you type.
                </p>
              </div>
            </div>
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Phone number"
              htmlFor={fieldId("phone")}
              error={errors.phone}
              hint="Optional contact number for account correspondence."
            >
              <Input
                id={fieldId("phone")}
                value={phone}
                maxLength={40}
                type="tel"
                autoComplete="tel"
                placeholder="+880 1XXX XXXXXX"
                aria-invalid={errors.phone ? true : undefined}
                disabled={pending}
                onChange={(event) => {
                  setPhone(event.target.value)
                  clearFieldError("phone")
                }}
              />
            </FormField>

            <FormField
              label="Role"
              hint="Roles are assigned by another administrator."
            >
              <div className="flex h-10 items-center rounded-xl border border-admin-line bg-admin-cream/40 px-3.5">
                <StatusBadge tone={getRoleTone(profile.role)}>
                  {getRoleLabel(profile.role)}
                </StatusBadge>
              </div>
            </FormField>
          </div>

          <FormField
            label="Address"
            htmlFor={fieldId("address")}
            error={errors.address}
            hint="Optional. Up to 300 characters."
          >
            <Textarea
              id={fieldId("address")}
              value={address}
              rows={3}
              maxLength={300}
              autoComplete="street-address"
              placeholder="Your contact address"
              aria-invalid={errors.address ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setAddress(event.target.value)
                clearFieldError("address")
              }}
            />
          </FormField>

          <InfoNotice
            tone="forest"
            icon={<ShieldCheck aria-hidden="true" className="size-4" />}
          >
            To change your password or end this session, open{" "}
            <Link
              href={adminRoutes.settings}
              className="font-semibold underline underline-offset-2"
            >
              Settings
            </Link>
            . Profile editing never changes your role or access level.
          </InfoNotice>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-admin-line pt-4">
            <AdminButton
              variant="secondary"
              disabled={pending}
              onClick={resetForm}
            >
              <Undo2 aria-hidden="true" className="size-4" />
              Reset
            </AdminButton>
            <AdminButton type="submit" loading={pending}>
              <Save aria-hidden="true" className="size-4" />
              Save changes
            </AdminButton>
          </div>
        </form>
      </SectionCard>
    </div>
  )
}

/**
 * Administrator profile (`/dashboard/admin/profile`): view and update your own
 * name, photo, phone and address. Role changes deliberately live elsewhere.
 */
export function ProfileView() {
  const { data, error, isLoading, refresh, setData } =
    useAdminQuery<AdminProfile>("/profile")

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Account"
        title="My Profile"
        description="Manage how your administrator account appears across the CaterPro workspace."
        actions={
          <AdminButton
            variant="secondary"
            size="sm"
            onClick={refresh}
            disabled={isLoading}
          >
            <RefreshCw
              aria-hidden="true"
              className={isLoading ? "size-4 animate-spin" : "size-4"}
            />
            Refresh
          </AdminButton>
        }
      />

      {isLoading && !data ? (
        <ProfileSkeleton />
      ) : error && !data ? (
        <ErrorState
          title="We couldn’t load your profile"
          message={error}
          onRetry={refresh}
        />
      ) : data ? (
        <div aria-busy={isLoading}>
          <ProfileForm
            key={data.id}
            profile={data}
            onSaved={(updated) => setData(updated)}
          />
        </div>
      ) : null}
    </div>
  )
}
