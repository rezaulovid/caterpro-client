"use client"

import { useEffect, useRef, useState } from "react"
import { Check, Copy, Fingerprint, LockKeyhole } from "lucide-react"

import { DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { InfoNotice } from "@/components/admin/ui/FilterBar"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { getRoleTone } from "@/constants/admin"
import { formatDate, getRoleLabel } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminProfile } from "@/types/admin"

type CopyState = "idle" | "copied" | "error"

const COPY_FEEDBACK_MS = 2000

export interface AccountInformationProps {
  profile: AdminProfile
  className?: string
}

function DateValue({
  value,
  withTime = false,
}: {
  value: string | null
  withTime?: boolean
}) {
  if (!value) {
    return <span className="text-admin-muted">Not recorded</span>
  }
  const label = formatDate(value, { withTime, fallback: "Not recorded" })
  if (label === "Not recorded") {
    return <span className="text-admin-muted">{label}</span>
  }
  return <time dateTime={value}>{label}</time>
}

/**
 * System-managed account metadata. Everything here is displayed read-only:
 * identifiers, role, status and timestamps are owned by the backend.
 */
export function AccountInformation({
  profile,
  className,
}: AccountInformationProps) {
  const [copyState, setCopyState] = useState<CopyState>("idle")
  const resetTimer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (resetTimer.current !== null) {
        window.clearTimeout(resetTimer.current)
      }
    },
    []
  )

  async function handleCopyId() {
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current)
    }

    if (!navigator.clipboard?.writeText) {
      setCopyState("error")
    } else {
      try {
        await navigator.clipboard.writeText(profile.id)
        setCopyState("copied")
      } catch {
        setCopyState("error")
      }
    }

    resetTimer.current = window.setTimeout(
      () => setCopyState("idle"),
      COPY_FEEDBACK_MS
    )
  }

  const copyAnnouncement =
    copyState === "copied"
      ? "User ID copied to clipboard."
      : copyState === "error"
        ? "Couldn’t copy automatically. Select the ID and copy it manually."
        : ""

  return (
    <SectionCard
      title="Account information"
      description="System-managed identifiers and account metadata."
      icon={Fingerprint}
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-admin-cream px-2.5 py-1 text-[11px] font-semibold text-admin-muted ring-1 ring-admin-line ring-inset">
          <LockKeyhole aria-hidden="true" className="size-3" />
          Read-only
        </span>
      }
      className={className}
    >
      <DetailGrid>
        <DetailItem label="User ID" full>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-lg bg-admin-cream/70 px-2 py-1 font-mono text-xs break-all text-admin-ink ring-1 ring-admin-line ring-inset">
              {profile.id}
            </code>
            <button
              type="button"
              onClick={() => void handleCopyId()}
              aria-label={
                copyState === "copied" ? "User ID copied" : "Copy user ID"
              }
              title="Copy user ID"
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-admin-line bg-admin-ivory text-admin-muted transition-colors hover:border-admin-forest/25 hover:text-admin-forest focus-visible:ring-4 focus-visible:ring-admin-forest/20 focus-visible:outline-none"
            >
              {copyState === "copied" ? (
                <Check aria-hidden="true" className="size-3.5 text-[#116b44]" />
              ) : (
                <Copy aria-hidden="true" className="size-3.5" />
              )}
            </button>
            <span
              aria-live="polite"
              className={cn(
                "text-[11px] font-medium",
                copyState === "error"
                  ? "text-admin-danger"
                  : "text-[#116b44]"
              )}
            >
              {copyAnnouncement}
            </span>
          </div>
        </DetailItem>

        <DetailItem label="Account role">
          <StatusBadge tone={getRoleTone(profile.role)}>
            {getRoleLabel(profile.role)}
          </StatusBadge>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-admin-muted">
            <LockKeyhole aria-hidden="true" className="size-3 shrink-0" />
            Assigned by another administrator
          </span>
        </DetailItem>

        <DetailItem label="Account status">
          <StatusBadge tone={profile.isActive ? "success" : "neutral"} dot>
            {profile.isActive ? "Active" : "Inactive"}
          </StatusBadge>
          <span className="mt-1 flex items-center gap-1 text-[11px] text-admin-muted">
            <LockKeyhole aria-hidden="true" className="size-3 shrink-0" />
            Activation is managed centrally
          </span>
        </DetailItem>

        <DetailItem label="Registration date">
          <DateValue value={profile.createdAt} />
        </DetailItem>

        <DetailItem label="Last updated">
          <DateValue value={profile.updatedAt} withTime />
        </DetailItem>
      </DetailGrid>

      <InfoNotice
        className="mt-5"
        icon={<LockKeyhole aria-hidden="true" className="size-4" />}
      >
        Your role and account status are read-only here. Only another
        administrator can change them, and your sign-in email is managed by your
        account.
      </InfoNotice>
    </SectionCard>
  )
}
