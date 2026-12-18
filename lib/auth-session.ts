import { headers } from "next/headers"

import { auth } from "@/lib/auth"

/**
 * Reads the current BetterAuth session for a server component. A database
 * outage must never take an authentication page down, so failures are logged
 * and treated as a signed-out visit.
 */
export async function getExistingSession() {
  try {
    return await auth.api.getSession({ headers: await headers() })
  } catch (error) {
    console.error("Unable to resolve the existing auth session.", error)
    return null
  }
}
