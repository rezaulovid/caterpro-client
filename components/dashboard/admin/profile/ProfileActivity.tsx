import {
  History,
  LogIn,
  Pencil,
  UserPlus,
  type LucideIcon,
} from "lucide-react"

import { SectionCard } from "@/components/admin/ui/SectionCard"
import { EmptyState } from "@/components/admin/ui/States"
import { formatDate } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminProfile } from "@/types/admin"

/** Friendly names for the field keys stored on `profile.updated` audit logs. */
const FIELD_LABELS: Record<string, string> = {
  name: "full name",
  image: "profile photo",
  phone: "phone number",
  address: "address",
  businessName: "business name",
  businessDescription: "business description",
  contactNumber: "business contact number",
  businessAddress: "business address",
  businessImage: "business photo",
}

const CREATED_ICON_CLASSES =
  "bg-admin-forest-soft text-admin-forest ring-admin-forest/10"
const SIGN_IN_ICON_CLASSES =
  "bg-[#e9f1f8] text-[#2d5f8a] ring-[#c5d9ea]"
const UPDATED_ICON_CLASSES =
  "bg-admin-orange-soft text-[#a9551c] ring-[#f1cdae]"

interface ActivityItem {
  id: string
  title: string
  description: string
  timestamp: string | null
  icon: LucideIcon
  iconClassName: string
}

function toTimestamp(value: string | null | undefined): number {
  if (!value) return 0
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? 0 : time
}

function fieldLabel(field: string): string {
  const known = FIELD_LABELS[field]
  if (known) return known
  return field
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase()
}

function describeFields(fields: string[]): string {
  const labels = Array.from(new Set(fields.map(fieldLabel).filter(Boolean)))
  if (labels.length === 0) return "Profile details were updated."
  if (labels.length === 1) return `Updated ${labels[0]}.`
  const last = labels[labels.length - 1]
  return `Updated ${labels.slice(0, -1).join(", ")} and ${last}.`
}

function buildActivityItems(profile: AdminProfile): ActivityItem[] {
  const items: ActivityItem[] = []

  if (profile.createdAt) {
    items.push({
      id: "account-created",
      title: "Account created",
      description: "Administrator account was registered.",
      timestamp: profile.createdAt,
      icon: UserPlus,
      iconClassName: CREATED_ICON_CLASSES,
    })
  }

  if (profile.lastLoginAt) {
    items.push({
      id: "last-sign-in",
      title: "Last sign-in",
      description: "Most recent sign-in to the admin workspace.",
      timestamp: profile.lastLoginAt,
      icon: LogIn,
      iconClassName: SIGN_IN_ICON_CLASSES,
    })
  }

  const updates = profile.recentActivity ?? []
  for (const entry of updates) {
    items.push({
      id: `profile-update-${entry.id}`,
      title: "Profile updated",
      description: describeFields(entry.fields),
      timestamp: entry.createdAt,
      icon: Pencil,
      iconClassName: UPDATED_ICON_CLASSES,
    })
  }

  // Older updates recorded before activity logging existed only surface via
  // the user's `updatedAt` timestamp. Only fall back to it when the audit log
  // has nothing for this profile, so an update is never listed twice.
  const updatedTime = toTimestamp(profile.updatedAt)
  const createdTime = toTimestamp(profile.createdAt)
  const hasUnloggedUpdate =
    updates.length === 0 &&
    updatedTime > 0 &&
    (createdTime === 0 || Math.abs(updatedTime - createdTime) > 1000)

  if (hasUnloggedUpdate) {
    items.push({
      id: "profile-updated-fallback",
      title: "Profile updated",
      description: "Profile details were updated.",
      timestamp: profile.updatedAt,
      icon: Pencil,
      iconClassName: UPDATED_ICON_CLASSES,
    })
  }

  return items.sort(
    (first, second) =>
      toTimestamp(second.timestamp) - toTimestamp(first.timestamp)
  )
}

export interface ProfileActivityProps {
  profile: AdminProfile
  className?: string
}

/**
 * Account timeline assembled exclusively from real backend data: the account
 * creation date, the latest session timestamp and the admin's own recorded
 * profile update audit entries. Nothing here is simulated.
 */
export function ProfileActivity({ profile, className }: ProfileActivityProps) {
  const items = buildActivityItems(profile)
  const recordedUpdates = profile.recentActivity?.length ?? 0

  return (
    <SectionCard
      title="Profile activity"
      description="Account events and recent profile changes, newest first."
      icon={History}
      className={className}
    >
      {items.length === 0 ? (
        <EmptyState
          compact
          icon={History}
          title="No activity recorded yet"
          description="Account events and profile updates will appear here as they happen."
        />
      ) : (
        <>
          <ol aria-label="Profile activity timeline" className="space-y-5">
            {items.map((item, index) => {
              const Icon = item.icon
              const isLast = index === items.length - 1
              return (
                <li key={item.id} className="relative flex gap-3.5">
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-9 bottom-[-1.25rem] left-[15px] w-px bg-admin-line"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full ring-1 ring-inset",
                      item.iconClassName
                    )}
                  >
                    <Icon aria-hidden="true" className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-[13px] leading-snug font-semibold text-admin-ink">
                        {item.title}
                      </p>
                      <time
                        dateTime={item.timestamp ?? undefined}
                        className="text-[11px] font-medium whitespace-nowrap text-admin-muted"
                      >
                        {formatDate(item.timestamp, {
                          withTime: true,
                          fallback: "Time not recorded",
                        })}
                      </time>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed break-words text-admin-muted">
                      {item.description}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>

          {recordedUpdates > 0 ? (
            <p className="mt-5 border-t border-admin-line pt-3 text-[11px] leading-relaxed text-admin-muted">
              Showing the {recordedUpdates} most recent profile{" "}
              {recordedUpdates === 1 ? "update" : "updates"} recorded for your
              account.
            </p>
          ) : null}
        </>
      )}
    </SectionCard>
  )
}
