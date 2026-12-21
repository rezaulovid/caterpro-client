"use client"

import { Activity, History, ShieldCheck, UserCog } from "lucide-react"

import { DetailEmpty, DetailGrid, DetailItem } from "@/components/admin/ui/Detail"
import { SectionCard } from "@/components/admin/ui/SectionCard"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { formatDate, formatDateTime } from "@/lib/admin-format"
import type { CustomerProfile } from "@/types/customer"

const FIELD_LABELS: Record<string, string> = {
  name: "Full name",
  image: "Profile photo",
  phone: "Phone number",
  address: "Contact address",
}

function describeActivityAction(action: string): string {
  if (action === "profile.updated") return "Profile updated"
  if (action === "account.created") return "Account created"
  const spaced = action.replace(/[._-]+/g, " ").trim()
  return spaced ? spaced.charAt(0).toUpperCase() + spaced.slice(1) : "Account activity"
}

function describeChangedFields(fields: readonly string[]): string | null {
  if (fields.length === 0) return null
  return fields.map((field) => FIELD_LABELS[field] ?? field).join(", ")
}

export interface CustomerAccountPanelProps {
  profile: CustomerProfile
  className?: string
}

/**
 * Read-only account details and the real profile activity trail returned by
 * `GET /api/profile` (`role`, status, last login and recent profile changes).
 */
export function CustomerAccountPanel({
  profile,
  className,
}: CustomerAccountPanelProps) {
  const activity = profile.recentActivity ?? []

  return (
    <div className={className}>
      <SectionCard
        title="Account information"
        description="Your CaterPro account status and sign-in details."
        icon={ShieldCheck}
      >
        <DetailGrid>
          <DetailItem label="Account role">
            <span className="inline-flex items-center gap-1.5">
              <UserCog
                aria-hidden="true"
                className="size-4 text-admin-muted"
              />
              Customer
            </span>
          </DetailItem>
          <DetailItem label="Account status">
            <StatusBadge tone={profile.isActive ? "success" : "neutral"} dot>
              {profile.isActive ? "Active" : "Inactive"}
            </StatusBadge>
          </DetailItem>
          <DetailItem label="Member since">
            {formatDate(profile.createdAt, { fallback: "Not recorded" })}
          </DetailItem>
          <DetailItem label="Last sign-in">
            {profile.lastLoginAt ? (
              formatDateTime(profile.lastLoginAt)
            ) : (
              <DetailEmpty />
            )}
          </DetailItem>
          <DetailItem label="Profile last updated" full>
            {profile.updatedAt ? (
              formatDateTime(profile.updatedAt)
            ) : (
              <DetailEmpty />
            )}
          </DetailItem>
        </DetailGrid>
      </SectionCard>

      <SectionCard
        title="Recent profile activity"
        description="A record of changes made to your personal information."
        icon={History}
        className="mt-5"
      >
        {activity.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-admin-line bg-admin-cream/35 px-4 py-4 text-sm text-admin-muted">
            <Activity aria-hidden="true" className="size-4 shrink-0" />
            No profile changes have been recorded yet. Updates you save here
            will appear in this list.
          </div>
        ) : (
          <ol className="space-y-3">
            {activity.map((entry) => {
              const changed = describeChangedFields(entry.fields ?? [])
              return (
                <li
                  key={entry.id}
                  className="flex items-start gap-3 rounded-xl border border-admin-line bg-admin-cream/25 px-3.5 py-3"
                >
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                    <Activity aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-admin-ink">
                      {describeActivityAction(entry.action)}
                    </p>
                    {changed ? (
                      <p className="mt-0.5 text-xs leading-relaxed text-admin-muted">
                        Changed: {changed}
                      </p>
                    ) : null}
                    <p className="mt-1 text-[11px] text-admin-muted">
                      {entry.createdAt
                        ? formatDateTime(entry.createdAt)
                        : "Time not recorded"}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </SectionCard>
    </div>
  )
}
