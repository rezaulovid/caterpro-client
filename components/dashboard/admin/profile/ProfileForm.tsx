"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronRight, RefreshCw } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog"
import { PageHeader } from "@/components/admin/ui/PageHeader"
import { ErrorState, Skeleton } from "@/components/admin/ui/States"
import { useToast } from "@/components/admin/ui/Toast"
import { adminRoutes } from "@/constants/admin"
import { useAdminQuery } from "@/hooks/use-admin-api"
import { getErrorMessage } from "@/lib/admin-api"
import {
  validateFullName,
  validatePhoneNumber,
} from "@/lib/auth-validation"
import { updateAdminProfile } from "@/services/admin/admin.service"
import type { AdminProfile, AdminProfileInput } from "@/types/admin"

import { AccountInformation } from "./AccountInformation"
import {
  PROFILE_FIELD_IDS,
  PersonalInformation,
  type PersonalInformationDraft,
  type PersonalInformationErrors,
  type PersonalInformationField,
} from "./PersonalInformation"
import { ProfileActivity } from "./ProfileActivity"
import { ProfileOverview } from "./ProfileOverview"
import { SecuritySettings } from "./SecuritySettings"

const PHONE_MAX_LENGTH = 40
const ADDRESS_MAX_LENGTH = 300

/** Mirrors `PROFILE_IMAGE_MAX_DATA_URL_LENGTH` on the API validator. */
const PROFILE_IMAGE_MAX_DATA_URL_LENGTH = 420_000
const PROFILE_IMAGE_MAX_URL_LENGTH = 2048
const INLINE_IMAGE_PATTERN =
  /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/i

const VALIDATED_FIELDS: readonly PersonalInformationField[] = [
  "name",
  "phone",
  "address",
]

function toDraft(profile: AdminProfile): PersonalInformationDraft {
  return {
    name: profile.name ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    image: profile.image ?? null,
  }
}

/** Trimmed values used for both dirty detection and the PATCH payload. */
function normalizeDraft(draft: PersonalInformationDraft): PersonalInformationDraft {
  return {
    name: draft.name.trim().replace(/\s+/g, " "),
    phone: draft.phone.trim().replace(/\s+/g, " "),
    address: draft.address.trim(),
    image: draft.image && draft.image.length > 0 ? draft.image : null,
  }
}

/** Only the fields that actually differ from the saved profile are sent. */
function buildUpdatePayload(
  profile: AdminProfile,
  draft: PersonalInformationDraft
): AdminProfileInput {
  const base = normalizeDraft(toDraft(profile))
  const next = normalizeDraft(draft)
  const payload: AdminProfileInput = {}

  if (next.name !== base.name) payload.name = next.name
  if (next.phone !== base.phone) payload.phone = next.phone
  if (next.address !== base.address) payload.address = next.address
  if (next.image !== base.image) payload.image = next.image ?? ""

  return payload
}

function isValidDraftImage(value: string): boolean {
  if (INLINE_IMAGE_PATTERN.test(value)) {
    return value.length <= PROFILE_IMAGE_MAX_DATA_URL_LENGTH
  }
  return (
    value.length <= PROFILE_IMAGE_MAX_URL_LENGTH &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  )
}

function validateDraft(draft: PersonalInformationDraft): PersonalInformationErrors {
  const nextErrors: PersonalInformationErrors = {}

  const nameError = validateFullName(draft.name)
  if (nameError) nextErrors.name = nameError

  const phone = normalizeDraft(draft).phone
  if (phone.length > PHONE_MAX_LENGTH) {
    nextErrors.phone = `Phone number must be ${PHONE_MAX_LENGTH} characters or fewer.`
  } else if (phone) {
    const phoneError = validatePhoneNumber(phone)
    if (phoneError) nextErrors.phone = phoneError
  }

  if (normalizeDraft(draft).address.length > ADDRESS_MAX_LENGTH) {
    nextErrors.address = `Address must be ${ADDRESS_MAX_LENGTH} characters or fewer.`
  }

  if (draft.image !== null && !isValidDraftImage(draft.image)) {
    nextErrors.image = "That photo couldn’t be used. Choose a different image."
  }

  return nextErrors
}

function ProfileBreadcrumb() {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-admin-muted">
        <li>
          <Link
            href={adminRoutes.overview}
            className="rounded-md transition-colors hover:text-admin-forest focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none"
          >
            Dashboard
          </Link>
        </li>
        <li aria-hidden="true" className="flex items-center">
          <ChevronRight className="size-3.5" />
        </li>
        <li>
          <span aria-current="page" className="font-semibold text-admin-ink">
            Profile
          </span>
        </li>
      </ol>
    </nav>
  )
}

function ProfilePageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your profile"
      aria-busy="true"
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,330px)_minmax(0,1fr)]"
    >
      <div className="min-w-0 space-y-5">
        <div className="overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card">
          <Skeleton className="h-28 rounded-none" />
          <div className="px-5 pb-6 sm:px-6">
            <Skeleton className="-mt-12 size-24 rounded-full ring-4 ring-admin-ivory" />
            <Skeleton className="mt-5 h-6 w-44 max-w-full" />
            <Skeleton className="mt-2 h-3.5 w-56 max-w-full" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Skeleton className="h-6 w-28 rounded-full" />
              <Skeleton className="h-6 w-36 rounded-full" />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Skeleton className="h-[62px] rounded-xl" />
              <Skeleton className="h-[62px] rounded-xl" />
            </div>
            <Skeleton className="mt-5 h-10 w-full rounded-xl" />
          </div>
        </div>
        <Skeleton className="h-[290px] rounded-2xl" />
        <Skeleton className="h-[260px] rounded-2xl" />
      </div>
      <div className="min-w-0 space-y-5">
        <Skeleton className="h-[350px] rounded-2xl" />
        <Skeleton className="h-[520px] rounded-2xl" />
      </div>
      <span className="sr-only">Loading your profile…</span>
    </div>
  )
}

/**
 * Composition root for `/dashboard/admin/profile`. Fetches the signed-in
 * administrator from the existing `/profile` endpoint, orchestrates view/edit
 * mode (draft, validation, dirty tracking and discard confirmation) and lays
 * out the overview, personal, account, security and activity sections.
 */
export function ProfileForm() {
  const router = useRouter()
  const { toast } = useToast()
  const {
    data: profile,
    error: loadError,
    isLoading,
    refresh,
    setData,
  } = useAdminQuery<AdminProfile>("/profile")

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<PersonalInformationDraft | null>(null)
  const [errors, setErrors] = useState<PersonalInformationErrors>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [imageBusy, setImageBusy] = useState(false)
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false)
  // Synchronous guard against double submits (double click / double Enter).
  const savingRef = useRef(false)

  const viewDraft = draft ?? (profile ? toDraft(profile) : null)
  const draftChanges =
    editing && profile && draft ? buildUpdatePayload(profile, draft) : null
  const dirty = draftChanges !== null && Object.keys(draftChanges).length > 0
  const refreshing = isLoading && profile !== null

  function exitEdit() {
    setEditing(false)
    setDraft(null)
    setErrors({})
    setSaveError(null)
    setImageBusy(false)
    setConfirmDiscardOpen(false)
  }

  function startEdit() {
    if (!profile || savingRef.current) return
    setDraft(toDraft(profile))
    setErrors({})
    setSaveError(null)
    setImageBusy(false)
    setEditing(true)
  }

  function handleFieldChange(field: PersonalInformationField, value: string) {
    setDraft((previous) =>
      previous ? { ...previous, [field]: value } : previous
    )
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setSaveError(null)
  }

  function handleImageChange(value: string | null) {
    setDraft((previous) =>
      previous ? { ...previous, image: value } : previous
    )
    setErrors((previous) => {
      if (!previous.image) return previous
      const next = { ...previous }
      delete next.image
      return next
    })
    setSaveError(null)
  }

  function requestCancel() {
    if (savingRef.current) return
    if (dirty) {
      setConfirmDiscardOpen(true)
      return
    }
    exitEdit()
  }

  // Warn before closing or reloading the tab with unsaved edits.
  useEffect(() => {
    if (!editing || !dirty) return

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      // Required by some browsers to trigger the confirmation prompt.
      event.returnValue = ""
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [editing, dirty])

  async function handleSubmit() {
    if (!profile || !draft || savingRef.current) return
    if (imageBusy) return

    const nextErrors = validateDraft(draft)
    const firstInvalid = VALIDATED_FIELDS.find(
      (field) => nextErrors[field] !== undefined
    )

    if (firstInvalid) {
      setErrors(nextErrors)
      setSaveError(null)
      const target = document.getElementById(PROFILE_FIELD_IDS[firstInvalid])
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

    if (nextErrors.image) {
      setErrors(nextErrors)
      return
    }

    const payload = buildUpdatePayload(profile, draft)
    if (Object.keys(payload).length === 0) {
      // Nothing actually changed after trimming; just leave edit mode.
      exitEdit()
      return
    }

    setErrors({})
    setSaveError(null)
    savingRef.current = true
    setSaving(true)

    try {
      const updated = await updateAdminProfile(payload)
      setData(updated)
      exitEdit()
      toast({
        title: "Profile updated",
        description: "Your profile changes have been saved.",
        variant: "success",
      })
      // Refresh server-rendered admin chrome (header/sidebar) with the new name
      // and photo.
      router.refresh()
    } catch (caught) {
      const message = getErrorMessage(caught)
      setSaveError(message)
      toast({
        title: "Couldn’t save your profile",
        description: message,
        variant: "error",
      })
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-4">
        <ProfileBreadcrumb />
        <PageHeader
          eyebrow="Account"
          title="My Profile"
          description="Manage your personal information and account preferences."
          actions={
            <AdminButton
              variant="secondary"
              loading={isLoading}
              disabled={editing || saving || isLoading}
              title={
                editing
                  ? "Save or cancel your edits before refreshing."
                  : undefined
              }
              onClick={refresh}
            >
              {isLoading ? null : (
                <RefreshCw aria-hidden="true" className="size-4" />
              )}
              {refreshing ? "Refreshing…" : "Refresh"}
            </AdminButton>
          }
        />
      </div>

      {profile ? (
        <>
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,330px)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-5">
              <ProfileOverview
                profile={profile}
                draft={editing ? viewDraft : null}
                editing={editing}
                onEdit={startEdit}
                editDisabled={saving || isLoading}
              />
              <AccountInformation profile={profile} />
              <ProfileActivity profile={profile} />
            </div>

            <div className="min-w-0 space-y-5">
              <PersonalInformation
                profile={profile}
                editing={editing}
                draft={viewDraft ?? toDraft(profile)}
                errors={errors}
                saving={saving}
                imageBusy={imageBusy}
                dirty={dirty}
                serverError={saveError}
                onFieldChange={handleFieldChange}
                onImageChange={handleImageChange}
                onImageBusyChange={setImageBusy}
                onSubmit={() => void handleSubmit()}
                onCancel={requestCancel}
                onEdit={startEdit}
              />
              <SecuritySettings />
            </div>
          </div>

          <ConfirmDialog
            open={confirmDiscardOpen}
            onOpenChange={setConfirmDiscardOpen}
            title="Discard unsaved changes?"
            description="Your unsaved profile changes will be lost. This can’t be undone."
            confirmLabel="Discard changes"
            cancelLabel="Keep editing"
            tone="danger"
            onConfirm={exitEdit}
          />
        </>
      ) : loadError ? (
        <ErrorState
          title="We couldn’t load your profile"
          message={loadError}
          onRetry={refresh}
        />
      ) : (
        <ProfilePageSkeleton />
      )}
    </div>
  )
}
