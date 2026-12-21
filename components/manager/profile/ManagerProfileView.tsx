"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  AtSign,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  ImageOff,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Store,
  UserRound,
  X,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { DetailEmpty, DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import {
  FormError,
  FormField,
  Input,
  Textarea,
} from "@/components/admin/ui/Field"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { ErrorState, Skeleton } from "@/components/admin/ui/States"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { useToast } from "@/components/admin/ui/Toast"
import {
  ProfileImageUpload,
  PROFILE_IMAGE_MAX_DATA_URL_LENGTH,
} from "@/components/dashboard/admin/profile/ProfileImageUpload"
import { useManagerQuery } from "@/hooks/use-manager-api"
import { formatDate, formatDateTime } from "@/lib/admin-format"
import { getErrorMessage } from "@/lib/manager-api"
import {
  validateFullName,
  validatePhoneNumber,
} from "@/lib/auth-validation"
import { cn } from "@/lib/utils"
import { updateManagerProfile } from "@/services/manager/manager.service"
import type {
  ManagerProfileData,
  ManagerProfileInput,
} from "@/types/manager"

/* ------------------------------- Constants ------------------------------- */

const BUSINESS_NAME_MIN = 2
const BUSINESS_NAME_MAX = 160
const BUSINESS_DESCRIPTION_MAX = 2000
const CONTACT_NUMBER_MAX = 40
const BUSINESS_ADDRESS_MAX = 300
const PHONE_MAX = 40
const ADDRESS_MAX = 300
const IMAGE_URL_MAX = 2048
const INLINE_IMAGE_PATTERN =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i

/* --------------------------------- Types --------------------------------- */

interface ProfileDraft {
  name: string
  phone: string
  address: string
  image: string | null
  businessName: string
  businessDescription: string
  contactNumber: string
  businessAddress: string
  businessImage: string | null
}

type ProfileField =
  | "name"
  | "phone"
  | "address"
  | "image"
  | "businessName"
  | "businessDescription"
  | "contactNumber"
  | "businessAddress"
  | "businessImage"

type ProfileErrors = Partial<Record<ProfileField, string>>

/* -------------------------------- Helpers -------------------------------- */

function toDraft(profile: ManagerProfileData): ProfileDraft {
  const business = profile.managerProfile
  return {
    name: profile.name ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    image: profile.image ?? null,
    businessName: business?.businessName ?? "",
    businessDescription: business?.description ?? "",
    contactNumber: business?.contactNumber ?? "",
    businessAddress: business?.address ?? "",
    businessImage: business?.image ?? null,
  }
}

function collapseSpaces(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

/** Trimmed values used for dirty detection and the PATCH payload. */
function normalizeDraft(draft: ProfileDraft): ProfileDraft {
  return {
    name: collapseSpaces(draft.name),
    phone: collapseSpaces(draft.phone),
    address: draft.address.trim(),
    image: draft.image && draft.image.length > 0 ? draft.image : null,
    businessName: collapseSpaces(draft.businessName),
    businessDescription: draft.businessDescription.trim(),
    contactNumber: collapseSpaces(draft.contactNumber),
    businessAddress: draft.businessAddress.trim(),
    businessImage:
      draft.businessImage && draft.businessImage.length > 0
        ? draft.businessImage
        : null,
  }
}

/** Only the fields that actually differ from the saved profile are sent. */
function buildUpdatePayload(
  profile: ManagerProfileData,
  draft: ProfileDraft
): ManagerProfileInput {
  const base = normalizeDraft(toDraft(profile))
  const next = normalizeDraft(draft)
  const payload: ManagerProfileInput = {}

  if (next.name !== base.name) payload.name = next.name
  if (next.phone !== base.phone) payload.phone = next.phone
  if (next.address !== base.address) payload.address = next.address
  if (next.image !== base.image) payload.image = next.image ?? ""

  if (next.businessName !== base.businessName) {
    payload.businessName = next.businessName
  }
  if (next.businessDescription !== base.businessDescription) {
    payload.businessDescription = next.businessDescription
  }
  if (next.contactNumber !== base.contactNumber) {
    payload.contactNumber = next.contactNumber
  }
  if (next.businessAddress !== base.businessAddress) {
    payload.businessAddress = next.businessAddress
  }
  if (next.businessImage !== base.businessImage) {
    payload.businessImage = next.businessImage ?? ""
  }

  return payload
}

function isValidImageValue(value: string): boolean {
  if (INLINE_IMAGE_PATTERN.test(value)) {
    return value.length <= PROFILE_IMAGE_MAX_DATA_URL_LENGTH
  }
  return (
    value.length <= IMAGE_URL_MAX &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  )
}

function isUsableImage(value: string | null | undefined): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    (value.startsWith("/") ||
      /^https?:\/\//i.test(value) ||
      INLINE_IMAGE_PATTERN.test(value))
  )
}

function validateDraft(draft: ProfileDraft): ProfileErrors {
  const next = normalizeDraft(draft)
  const errors: ProfileErrors = {}

  const nameError = validateFullName(next.name)
  if (nameError) errors.name = nameError

  if (next.phone) {
    if (next.phone.length > PHONE_MAX) {
      errors.phone = `Phone number must be ${PHONE_MAX} characters or fewer.`
    } else {
      const phoneError = validatePhoneNumber(next.phone)
      if (phoneError) errors.phone = phoneError
    }
  }

  if (next.address.length > ADDRESS_MAX) {
    errors.address = `Address must be ${ADDRESS_MAX} characters or fewer.`
  }

  if (next.image !== null && !isValidImageValue(next.image)) {
    errors.image = "That photo couldn’t be used. Choose a different image."
  }

  // Business profile
  if (!next.businessName) {
    errors.businessName = "Business name is required."
  } else if (next.businessName.length < BUSINESS_NAME_MIN) {
    errors.businessName = `Business name must be at least ${BUSINESS_NAME_MIN} characters.`
  } else if (next.businessName.length > BUSINESS_NAME_MAX) {
    errors.businessName = `Business name must be ${BUSINESS_NAME_MAX} characters or fewer.`
  }

  if (next.businessDescription.length > BUSINESS_DESCRIPTION_MAX) {
    errors.businessDescription = `Description must be ${BUSINESS_DESCRIPTION_MAX} characters or fewer.`
  }

  if (next.contactNumber) {
    if (next.contactNumber.length > CONTACT_NUMBER_MAX) {
      errors.contactNumber = `Contact number must be ${CONTACT_NUMBER_MAX} characters or fewer.`
    } else {
      const contactError = validatePhoneNumber(next.contactNumber)
      if (contactError) errors.contactNumber = contactError
    }
  }

  if (next.businessAddress.length > BUSINESS_ADDRESS_MAX) {
    errors.businessAddress = `Address must be ${BUSINESS_ADDRESS_MAX} characters or fewer.`
  }

  if (next.businessImage !== null && !isValidImageValue(next.businessImage)) {
    errors.businessImage =
      "That business image couldn’t be used. Choose a different image."
  }

  return errors
}

/* ------------------------------- Subviews -------------------------------- */

function BusinessImage({
  src,
  alt,
  className,
}: {
  src: string | null | undefined
  alt: string
  className?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = isUsableImage(src) && failedSrc !== src

  return (
    <span
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-admin-forest-soft text-admin-forest ring-1 ring-admin-line",
        className
      )}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, 480px"
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      ) : (
        <ImageOff aria-hidden="true" className="size-6 text-admin-muted" />
      )}
    </span>
  )
}

function ProfileSkeleton() {
  return (
    <div
      className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12"
      aria-busy="true"
      role="status"
      aria-label="Loading your profile"
    >
      <div className="space-y-5 xl:col-span-7">
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="mt-2 h-3 w-64" />
          <Skeleton className="mt-5 h-40 w-full rounded-2xl" />
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
      <div className="space-y-5 xl:col-span-5">
        <div className="rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card sm:p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-4 h-36 w-full rounded-2xl" />
          <Skeleton className="mt-4 h-4 w-2/3" />
          <Skeleton className="mt-2 h-3 w-full" />
          <Skeleton className="mt-2 h-3 w-4/5" />
        </div>
      </div>
      <span className="sr-only">Loading profile…</span>
    </div>
  )
}

/* --------------------------------- View ---------------------------------- */

/**
 * `/dashboard/manager/profile` — business and personal profile editor.
 * View mode shows the saved profile; Edit mode unlocks every editable field
 * with live previews, validation and a single Save / Cancel flow. Email stays
 * read-only. Only changed fields are sent to `PATCH /api/profile`.
 */
export function ManagerProfileView() {
  const router = useRouter()
  const { toast } = useToast()

  const profileQuery = useManagerQuery<ManagerProfileData>("/profile")
  const profile = profileQuery.data
  const { setData } = profileQuery

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<ProfileDraft | null>(null)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)

  const startEditing = () => {
    if (!profile) return
    setDraft(toDraft(profile))
    setErrors({})
    setFormError(null)
    setEditing(true)
  }

  const cancelEditing = () => {
    if (saving) return
    setEditing(false)
    setDraft(null)
    setErrors({})
    setFormError(null)
    setImageBusy(false)
  }

  const clearError = (field: ProfileField) => {
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    if (formError) setFormError(null)
  }

  const updateField = <K extends keyof ProfileDraft>(
    key: K,
    value: ProfileDraft[K]
  ) => {
    setDraft((previous) => (previous ? { ...previous, [key]: value } : previous))
    clearError(key as ProfileField)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!profile || !draft || saving) return

    const nextErrors = validateDraft(draft)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Please fix the highlighted fields before saving.")
      const firstError = Object.values(nextErrors)[0]
      if (firstError) {
        toast({
          title: "Please check the form",
          description: firstError,
          variant: "error",
        })
      }
      return
    }

    const payload = buildUpdatePayload(profile, draft)
    if (Object.keys(payload).length === 0) {
      toast({
        title: "No changes to save",
        description: "Your profile is already up to date.",
        variant: "info",
      })
      setEditing(false)
      setDraft(null)
      setFormError(null)
      return
    }

    setSaving(true)
    setFormError(null)
    try {
      const updated = await updateManagerProfile(payload)
      setData(updated)
      setEditing(false)
      setDraft(null)
      setErrors({})
      toast({
        title: "Profile updated",
        description: "Your business and personal details have been saved.",
        variant: "success",
      })
      // Refresh the server-rendered header/sidebar with the new name and photo.
      router.refresh()
    } catch (error) {
      const message = getErrorMessage(error)
      setFormError(message)
      toast({
        title: "Couldn’t save your profile",
        description: message,
        variant: "error",
      })
    } finally {
      setSaving(false)
    }
  }

  /* --------------------------- Derived display --------------------------- */

  const shown = draft ?? (profile ? toDraft(profile) : null)

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Business Profile"
        title="Business Profile"
        description="Manage how your catering business appears to customers and keep your personal contact details up to date."
        actions={
          <>
            {editing ? (
              <>
                <AdminButton
                  variant="secondary"
                  disabled={saving}
                  onClick={cancelEditing}
                >
                  <X aria-hidden="true" className="size-4" />
                  Cancel
                </AdminButton>
                <AdminButton
                  type="submit"
                  form="manager-profile-form"
                  variant="primary"
                  loading={saving}
                  disabled={imageBusy}
                  title={
                    imageBusy
                      ? "Wait for the image to finish processing"
                      : undefined
                  }
                >
                  <Save aria-hidden="true" className="size-4" />
                  Save Changes
                </AdminButton>
              </>
            ) : (
              <>
                <AdminButton
                  variant="secondary"
                  onClick={profileQuery.refresh}
                  loading={profileQuery.isLoading && !!profile}
                  disabled={!profile || editing}
                >
                  <RefreshCw aria-hidden="true" className="size-4" />
                  Refresh
                </AdminButton>
                <AdminButton
                  variant="primary"
                  onClick={startEditing}
                  disabled={!profile}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                  Edit Profile
                </AdminButton>
              </>
            )}
          </>
        }
      />

      {profileQuery.isLoading && !profile ? (
        <ProfileSkeleton />
      ) : profileQuery.error && !profile ? (
        <ErrorState
          title="We couldn’t load your profile"
          message={profileQuery.error}
          onRetry={profileQuery.refresh}
        />
      ) : profile && shown ? (
        <form
          id="manager-profile-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={saving}
        >
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
            {/* Editable details */}
            <div className="min-w-0 space-y-5 xl:col-span-7">
              {editing && formError ? <FormError message={formError} /> : null}

              {editing ? (
                <InfoNotice
                  tone="info"
                  icon={<Info aria-hidden="true" className="size-4" />}
                >
                  You’re editing your profile. Changes are applied only when you
                  choose <span className="font-semibold">Save Changes</span>;
                  Cancel discards them.
                </InfoNotice>
              ) : null}

              {/* Business profile */}
              <SectionCard
                title="Business Profile"
                description="This information is shown to customers browsing your packages and booking with you."
                icon={Store}
              >
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1 text-xs font-semibold tracking-wide text-admin-ink">
                      Business image
                    </span>
                    {editing ? (
                      <ProfileImageUpload
                        name={shown.businessName || "Business"}
                        value={shown.businessImage}
                        disabled={saving}
                        error={errors.businessImage}
                        onChange={(value) => updateField("businessImage", value)}
                        onPendingChange={setImageBusy}
                      />
                    ) : (
                      <div className="flex flex-col gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4 sm:flex-row sm:items-center">
                        <BusinessImage
                          src={shown.businessImage}
                          alt={
                            shown.businessName
                              ? `${shown.businessName} business image`
                              : "Business image"
                          }
                          className="h-36 w-full shrink-0 rounded-2xl sm:h-24 sm:w-40"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-admin-ink">
                            {shown.businessName || "Your catering business"}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-admin-muted">
                            Your business cover image appears on your public
                            profile and package pages. Choose Edit Profile to
                            upload a new one.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {editing ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        label="Business name"
                        htmlFor="manager-business-name"
                        required
                        error={errors.businessName}
                        hint={`${normalizeDraft(shown).businessName.length}/${BUSINESS_NAME_MAX} characters.`}
                      >
                        <Input
                          id="manager-business-name"
                          value={shown.businessName}
                          onChange={(event) =>
                            updateField("businessName", event.target.value)
                          }
                          placeholder="e.g. Royal Feast Catering"
                          maxLength={BUSINESS_NAME_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.businessName)}
                          autoComplete="organization"
                        />
                      </FormField>

                      <FormField
                        label="Contact number"
                        htmlFor="manager-contact-number"
                        error={errors.contactNumber}
                        hint="Optional. Customers may call this number for enquiries."
                      >
                        <Input
                          id="manager-contact-number"
                          type="tel"
                          value={shown.contactNumber}
                          onChange={(event) =>
                            updateField("contactNumber", event.target.value)
                          }
                          placeholder="e.g. +880 1712-345678"
                          maxLength={CONTACT_NUMBER_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.contactNumber)}
                          autoComplete="tel"
                        />
                      </FormField>

                      <FormField
                        label="Business address"
                        htmlFor="manager-business-address"
                        error={errors.businessAddress}
                        className="sm:col-span-2"
                        hint="Optional. Where customers can find your kitchen or office."
                      >
                        <Input
                          id="manager-business-address"
                          value={shown.businessAddress}
                          onChange={(event) =>
                            updateField("businessAddress", event.target.value)
                          }
                          placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka"
                          maxLength={BUSINESS_ADDRESS_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.businessAddress)}
                          autoComplete="street-address"
                        />
                      </FormField>

                      <FormField
                        label="Business description"
                        htmlFor="manager-business-description"
                        error={errors.businessDescription}
                        className="sm:col-span-2"
                        hint={`${normalizeDraft(shown).businessDescription.length}/${BUSINESS_DESCRIPTION_MAX} characters. Tell customers about your cuisine, team and service.`}
                      >
                        <Textarea
                          id="manager-business-description"
                          value={shown.businessDescription}
                          onChange={(event) =>
                            updateField(
                              "businessDescription",
                              event.target.value
                            )
                          }
                          placeholder="Describe your catering business, specialties and the experience you offer…"
                          rows={4}
                          maxLength={BUSINESS_DESCRIPTION_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.businessDescription)}
                        />
                      </FormField>
                    </div>
                  ) : (
                    <DetailGrid>
                      <DetailItem label="Business name">
                        {shown.businessName || <DetailEmpty />}
                      </DetailItem>
                      <DetailItem label="Contact number">
                        {shown.contactNumber ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone
                              aria-hidden="true"
                              className="size-3.5 text-admin-muted"
                            />
                            {shown.contactNumber}
                          </span>
                        ) : (
                          <DetailEmpty />
                        )}
                      </DetailItem>
                      <DetailItem label="Business address" full>
                        {shown.businessAddress ? (
                          <span className="inline-flex items-start gap-1.5">
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                            />
                            <span>{shown.businessAddress}</span>
                          </span>
                        ) : (
                          <DetailEmpty />
                        )}
                      </DetailItem>
                      <DetailItem label="Description" full>
                        {shown.businessDescription ? (
                          <span className="whitespace-pre-line">
                            {shown.businessDescription}
                          </span>
                        ) : (
                          <DetailEmpty />
                        )}
                      </DetailItem>
                    </DetailGrid>
                  )}
                </div>
              </SectionCard>

              {/* Personal information */}
              <SectionCard
                title="Personal Information"
                description="Your personal name and contact details for account communication."
                icon={UserRound}
              >
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <span className="flex items-center gap-1 text-xs font-semibold tracking-wide text-admin-ink">
                      Profile photo
                    </span>
                    {editing ? (
                      <ProfileImageUpload
                        name={shown.name || "Manager"}
                        value={shown.image}
                        disabled={saving}
                        error={errors.image}
                        onChange={(value) => updateField("image", value)}
                        onPendingChange={setImageBusy}
                      />
                    ) : (
                      <div className="flex items-center gap-4 rounded-2xl border border-admin-line bg-admin-cream/30 p-4">
                        <Avatar
                          name={shown.name || "Manager"}
                          image={shown.image}
                          size="xl"
                          className="size-16 text-lg ring-4 ring-admin-ivory"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-admin-ink">
                            {shown.name || "Your name"}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-admin-muted">
                            Shown in the dashboard header and on your recent
                            activity.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {editing ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        label="Full name"
                        htmlFor="manager-profile-name"
                        required
                        error={errors.name}
                      >
                        <Input
                          id="manager-profile-name"
                          value={shown.name}
                          onChange={(event) =>
                            updateField("name", event.target.value)
                          }
                          placeholder="Your full name"
                          maxLength={120}
                          disabled={saving}
                          aria-invalid={Boolean(errors.name)}
                          autoComplete="name"
                        />
                      </FormField>

                      <FormField
                        label="Phone number"
                        htmlFor="manager-profile-phone"
                        error={errors.phone}
                        hint="Optional. Used for account notifications."
                      >
                        <Input
                          id="manager-profile-phone"
                          type="tel"
                          value={shown.phone}
                          onChange={(event) =>
                            updateField("phone", event.target.value)
                          }
                          placeholder="e.g. +880 1712-345678"
                          maxLength={PHONE_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.phone)}
                          autoComplete="tel"
                        />
                      </FormField>

                      <FormField
                        label="Address"
                        htmlFor="manager-profile-address"
                        error={errors.address}
                        className="sm:col-span-2"
                        hint="Optional. Your personal contact address."
                      >
                        <Input
                          id="manager-profile-address"
                          value={shown.address}
                          onChange={(event) =>
                            updateField("address", event.target.value)
                          }
                          placeholder="e.g. Dhanmondi, Dhaka"
                          maxLength={ADDRESS_MAX}
                          disabled={saving}
                          aria-invalid={Boolean(errors.address)}
                          autoComplete="street-address"
                        />
                      </FormField>
                    </div>
                  ) : (
                    <DetailGrid>
                      <DetailItem label="Full name">
                        {shown.name || <DetailEmpty />}
                      </DetailItem>
                      <DetailItem label="Phone number">
                        {shown.phone ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone
                              aria-hidden="true"
                              className="size-3.5 text-admin-muted"
                            />
                            {shown.phone}
                          </span>
                        ) : (
                          <DetailEmpty />
                        )}
                      </DetailItem>
                      <DetailItem label="Address" full>
                        {shown.address ? (
                          <span className="inline-flex items-start gap-1.5">
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                            />
                            <span>{shown.address}</span>
                          </span>
                        ) : (
                          <DetailEmpty />
                        )}
                      </DetailItem>
                    </DetailGrid>
                  )}
                </div>
              </SectionCard>
            </div>

            {/* Live preview + account */}
            <div className="min-w-0 space-y-5 xl:col-span-5">
              <SectionCard
                title="Business Preview"
                description="How your business details read at a glance. Updates live while you edit."
                icon={Building2}
              >
                <div className="overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory">
                  <BusinessImage
                    src={shown.businessImage}
                    alt={
                      shown.businessName
                        ? `${shown.businessName} cover image`
                        : "Business cover image"
                    }
                    className="h-36 w-full"
                  />
                  <div className="space-y-3 p-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge tone="forest">Catering Manager</StatusBadge>
                        {profile.isActive ? (
                          <StatusBadge tone="success" dot>
                            Active
                          </StatusBadge>
                        ) : (
                          <StatusBadge tone="neutral" dot>
                            Inactive
                          </StatusBadge>
                        )}
                      </div>
                      <p className="mt-2 font-display text-xl leading-snug font-semibold text-admin-ink">
                        {shown.businessName || "Your catering business"}
                      </p>
                      <p className="mt-0.5 text-xs text-admin-muted">
                        Managed by {shown.name || "you"}
                      </p>
                    </div>

                    <p className="text-[13px] leading-relaxed whitespace-pre-line text-admin-muted">
                      {shown.businessDescription ||
                        "No business description yet. Add one so customers know what makes your catering special."}
                    </p>

                    <div className="space-y-2 border-t border-admin-line pt-3 text-[13px]">
                      <p className="flex items-start gap-2 text-admin-ink">
                        <Phone
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                        />
                        {shown.contactNumber ? (
                          <span>{shown.contactNumber}</span>
                        ) : (
                          <span className="text-admin-muted">
                            No contact number added
                          </span>
                        )}
                      </p>
                      <p className="flex items-start gap-2 text-admin-ink">
                        <MapPin
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-admin-muted"
                        />
                        {shown.businessAddress ? (
                          <span>{shown.businessAddress}</span>
                        ) : (
                          <span className="text-admin-muted">
                            No business address added
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </SectionCard>

              <SectionCard
                title="Account Information"
                description="Your sign-in email and account metadata."
                icon={ShieldCheck}
              >
                <div className="space-y-4">
                  {editing ? (
                    <FormField
                      label="Email address"
                      htmlFor="manager-profile-email"
                      hint="Your email is used to sign in and can’t be changed here."
                    >
                      <Input
                        id="manager-profile-email"
                        type="email"
                        value={profile.email}
                        readOnly
                        disabled
                        aria-readonly="true"
                        className="bg-admin-cream/50"
                      />
                    </FormField>
                  ) : (
                    <div className="flex items-start gap-3 rounded-2xl border border-admin-line bg-admin-cream/30 p-3.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                        <Mail aria-hidden="true" className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                          <AtSign aria-hidden="true" className="size-3" />
                          Email address
                        </p>
                        <p className="mt-1 text-sm font-semibold break-all text-admin-ink">
                          {profile.email}
                        </p>
                        <p className="mt-0.5 text-[11px] text-admin-muted">
                          Used to sign in · read-only
                        </p>
                      </div>
                    </div>
                  )}

                  <DetailGrid>
                    <DetailItem label="Account role">
                      <StatusBadge tone="orange">
                        Catering Manager
                      </StatusBadge>
                    </DetailItem>
                    <DetailItem label="Account status">
                      {profile.isActive ? (
                        <StatusBadge tone="success" dot>
                          Active
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral" dot>
                          Inactive
                        </StatusBadge>
                      )}
                    </DetailItem>
                    <DetailItem label="Member since">
                      <span className="inline-flex items-center gap-1.5">
                        <BadgeCheck
                          aria-hidden="true"
                          className="size-3.5 text-admin-muted"
                        />
                        {profile.createdAt
                          ? formatDate(profile.createdAt)
                          : "—"}
                      </span>
                    </DetailItem>
                    <DetailItem label="Last sign-in">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          aria-hidden="true"
                          className="size-3.5 text-admin-muted"
                        />
                        {profile.lastLoginAt
                          ? formatDateTime(profile.lastLoginAt)
                          : "—"}
                      </span>
                    </DetailItem>
                  </DetailGrid>

                  {!editing && profile.updatedAt ? (
                    <p className="flex items-center gap-1.5 border-t border-admin-line pt-3 text-[11px] text-admin-muted">
                      <CheckCircle2
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                      Last profile update {formatDateTime(profile.updatedAt)}
                    </p>
                  ) : null}
                </div>
              </SectionCard>
            </div>
          </div>
        </form>
      ) : null}
    </div>
  )
}
