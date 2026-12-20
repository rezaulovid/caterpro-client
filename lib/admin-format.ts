import type {
  AdminRole,
  ManagerApprovalStatus,
  PackageStatus,
} from "@/types/admin"

/** Locale-stable display helpers shared by every admin surface. */

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

const numberFormatter = new Intl.NumberFormat("en-US")

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Formats an ISO timestamp as `12 Jan 2026` (or with time). */
export function formatDate(
  value: string | Date | null | undefined,
  options: { withTime?: boolean; fallback?: string } = {}
): string {
  const date = toDate(value)
  if (!date) return options.fallback ?? "—"
  return options.withTime ? dateTimeFormatter.format(date) : dateFormatter.format(date)
}

/** Formats an ISO timestamp as a date-time string. */
export function formatDateTime(value: string | Date | null | undefined): string {
  return formatDate(value, { withTime: true })
}

/** Converts an ISO date into the `YYYY-MM-DD` value used by date inputs. */
export function toDateInputValue(value: string | Date | null | undefined): string {
  const date = toDate(value)
  if (!date) return ""
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

/** `2026-01` → `Jan 2026`. Unknown formats are returned unchanged. */
export function formatMonth(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return month
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)))
}

/** Short month label (`Jan`) for dense chart axes. */
export function formatMonthShort(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return month
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthIndex, 1)))
}

/** Whole-number formatting with thousands separators. */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "0"
  return numberFormatter.format(Math.round(value))
}

/** BDT amount including the taka symbol; decimals are kept only when needed. */
export function formatTaka(value: number): string {
  const safe = Number.isFinite(value) ? value : 0
  const hasFraction = Math.abs(safe - Math.round(safe)) > 0.004
  const formatted = hasFraction
    ? safe.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : numberFormatter.format(Math.round(safe))
  return `৳${formatted}`
}

/** Compact taka label for chart axes and tight cards (`৳1.2L`). */
export function formatTakaCompact(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0
  if (safe >= 10_000_000) return `৳${trimZero(safe / 10_000_000)}Cr`
  if (safe >= 100_000) return `৳${trimZero(safe / 100_000)}L`
  if (safe >= 1_000) return `৳${trimZero(safe / 1_000)}k`
  return `৳${Math.round(safe)}`
}

function trimZero(value: number): string {
  const fixed = value >= 10 ? value.toFixed(0) : value.toFixed(1)
  return fixed.replace(/\.0$/, "")
}

/** Formats a percentage change, showing `New` when there is no baseline. */
export function formatChange(value: number | null): string {
  if (value === null) return "New"
  if (value === 0) return "0%"
  const rounded = Math.round(value * 10) / 10
  return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)}%`
}

/** Uppercase initials for avatar fallbacks (max two characters). */
export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return "?"
  const first = parts[0]?.[0] ?? ""
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : ""
  return `${first}${last}`.toUpperCase() || "?"
}

const ROLE_LABELS: Record<AdminRole, string> = {
  admin: "Administrator",
  manager: "Catering Manager",
  customer: "Customer",
}

export function getRoleLabel(role: AdminRole | string): string {
  return ROLE_LABELS[role as AdminRole] ?? role
}

const APPROVAL_LABELS: Record<ManagerApprovalStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
}

export function getApprovalLabel(status: ManagerApprovalStatus): string {
  return APPROVAL_LABELS[status] ?? status
}

const PACKAGE_STATUS_LABELS: Record<PackageStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
}

export function getPackageStatusLabel(status: PackageStatus): string {
  return PACKAGE_STATUS_LABELS[status] ?? status
}

/** Human-friendly relative time for notification lists. */
export function formatRelativeTime(value: string | null | undefined): string {
  const date = toDate(value)
  if (!date) return "—"
  const seconds = Math.round((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return "just now"
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  return formatDate(date)
}
