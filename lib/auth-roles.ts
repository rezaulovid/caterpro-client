import { roleHomeRoutes, routes } from "@/constants/navigation"
import type { UserRole } from "@/types/auth"

/**
 * Aliases accepted from the auth layer, keyed by their normalised form. The
 * canonical values match the BetterAuth admin plugin roles in `lib/auth.ts`.
 */
const ROLE_ALIASES: Record<string, UserRole> = {
  admin: "admin",
  administrator: "admin",
  catering_manager: "catering_manager",
  cateringmanager: "catering_manager",
  manager: "catering_manager",
  customer: "customer",
  user: "customer",
}

/** Highest-privilege role wins when BetterAuth returns multiple roles. */
const ROLE_PRIORITY: readonly UserRole[] = [
  "admin",
  "catering_manager",
  "customer",
]

/**
 * Normalises the role stored by BetterAuth into one of CaterPro's three roles.
 * Unknown, malformed or missing roles fall back to the least-privileged
 * `customer` role so bad data can never widen access.
 */
export function normalizeUserRole(role: unknown): UserRole {
  if (typeof role !== "string") return "customer"

  const roles = role
    .split(",")
    .map((part) => ROLE_ALIASES[part.trim().toLowerCase().replace(/[\s-]+/g, "_")])
    .filter((part): part is UserRole => Boolean(part))

  return ROLE_PRIORITY.find((candidate) => roles.includes(candidate)) ?? "customer"
}

/**
 * Returns the post-login destination for a user role. Destinations come from a
 * fixed internal map — never from user-controlled input such as a query
 * string — which prevents open redirects.
 */
export function getRoleHomePath(role: unknown): string {
  return roleHomeRoutes[normalizeUserRole(role)] ?? routes.dashboard
}

/**
 * Validates an optional post-login return path to a package's booking section.
 * Only fixed internal package detail paths are accepted so a user-supplied
 * `callbackUrl` can never become an open redirect.
 */
export function getSafePostLoginDestination(value: unknown): string | null {
  if (typeof value !== "string") return null

  const trimmed = value.trim()
  return /^\/packages\/[a-f0-9]{24}(?:#booking-options)?$/i.test(trimmed)
    ? trimmed
    : null
}
