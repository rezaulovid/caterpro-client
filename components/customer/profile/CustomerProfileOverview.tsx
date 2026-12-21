"use client"

import { CalendarDays, Mail, Pencil, Phone, UserRound } from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { formatDate, formatDateTime } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { CustomerProfile } from "@/types/customer"

export interface CustomerProfileOverviewDraft {
  name: string
  phone: string
  image: string | null
}

export interface CustomerProfileOverviewProps {
  profile: CustomerProfile
  /** Unsaved editor values; when provided they power the live preview. */
  draft?: CustomerProfileOverviewDraft | null
  editing?: boolean
  onEdit?: () => void
  editDisabled?: boolean
  className?: string
}

/**
 * Identity card for the signed-in customer: photo, name, email, Customer role,
 * account status, member-since date and the entry point into edit mode.
 */
export function CustomerProfileOverview({
  profile,
  draft = null,
  editing = false,
  onEdit,
  editDisabled = false,
  className,
}: CustomerProfileOverviewProps) {
  const displayName = draft?.name.trim() || profile.name
  const displayImage = draft ? draft.image : profile.image
  const displayPhone = draft ? draft.phone.trim() : (profile.phone ?? "")

  return (
    <section
      aria-label="Profile overview"
      className={cn(
        "overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-card",
        className
      )}
    >
      <div className="relative h-28 overflow-hidden bg-admin-forest-dark">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-admin-forest-deep via-admin-forest to-admin-forest-dark"
        />
        <div
          aria-hidden="true"
          className="absolute -top-14 -right-10 size-44 rounded-full bg-admin-orange/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-20 -left-12 size-48 rounded-full bg-admin-forest-soft/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.14] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:16px_16px]"
        />

        <span className="absolute top-3.5 left-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-admin-cream ring-1 ring-white/20 backdrop-blur-sm sm:left-6">
          <UserRound aria-hidden="true" className="size-3" />
          Customer
        </span>

        {editing ? (
          <span className="absolute top-3.5 right-5 inline-flex items-center gap-1.5 rounded-full bg-admin-orange px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-white shadow-sm sm:right-6">
            <Pencil aria-hidden="true" className="size-3" />
            Editing
          </span>
        ) : null}
      </div>

      <div className="px-5 pb-6 sm:px-6">
        <div className="-mt-12 flex items-end justify-between gap-3">
          <Avatar
            name={displayName}
            image={displayImage}
            size="xl"
            className="size-24 text-2xl shadow-[0_18px_36px_-22px_rgba(6,78,59,0.95)] ring-4 ring-admin-ivory"
          />
          <StatusBadge tone={profile.isActive ? "success" : "neutral"} dot>
            {profile.isActive ? "Active" : "Inactive"}
          </StatusBadge>
        </div>

        <h2 className="mt-4 font-display text-2xl leading-tight font-semibold tracking-[-0.01em] break-words text-admin-ink">
          {displayName}
        </h2>
        <p className="mt-1 flex items-start gap-1.5 text-sm break-all text-admin-muted">
          <Mail
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-admin-muted"
          />
          <span>{profile.email}</span>
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge tone="forest">Customer</StatusBadge>
          <span className="inline-flex items-center gap-1 rounded-full bg-admin-cream px-2.5 py-1 text-[11px] font-semibold text-admin-muted ring-1 ring-admin-line ring-inset">
            CaterPro member
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-admin-line pt-4">
          <div className="min-w-0 rounded-xl bg-admin-cream/45 px-3 py-2.5 ring-1 ring-admin-line/70 ring-inset">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              <CalendarDays aria-hidden="true" className="size-3.5" />
              Member since
            </dt>
            <dd className="mt-1 text-[13px] font-semibold text-admin-ink">
              {formatDate(profile.createdAt, { fallback: "Not recorded" })}
            </dd>
          </div>
          <div className="min-w-0 rounded-xl bg-admin-cream/45 px-3 py-2.5 ring-1 ring-admin-line/70 ring-inset">
            <dt className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-[0.12em] text-admin-muted uppercase">
              <Phone aria-hidden="true" className="size-3.5" />
              Phone
            </dt>
            <dd
              className={
                displayPhone
                  ? "mt-1 truncate text-[13px] font-semibold text-admin-ink"
                  : "mt-1 text-[13px] font-medium text-admin-muted"
              }
              title={displayPhone || undefined}
            >
              {displayPhone || "Not provided"}
            </dd>
          </div>
        </dl>

        <AdminButton
          variant={editing ? "secondary" : "primary"}
          className="mt-5 w-full"
          disabled={editing || editDisabled}
          onClick={onEdit}
        >
          <Pencil aria-hidden="true" className="size-4" />
          {editing ? "Editing profile…" : "Edit Profile"}
        </AdminButton>

        {editing ? (
          <p className="mt-2 text-center text-[11px] leading-relaxed text-admin-muted">
            Changes are previewed above. Save your details to apply them.
          </p>
        ) : (
          <p className="mt-3 text-center text-[11px] leading-relaxed text-admin-muted">
            Last account activity:{" "}
            <span className="font-medium text-admin-ink">
              {profile.lastLoginAt
                ? formatDateTime(profile.lastLoginAt)
                : "Not recorded"}
            </span>
          </p>
        )}
      </div>
    </section>
  )
}
