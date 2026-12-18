import { createAuthClient } from "better-auth/react"
import { adminClient } from "better-auth/client/plugins"

/**
 * BetterAuth browser client. When `NEXT_PUBLIC_APP_URL` is not set, requests
 * target the current origin so sign-in works on any host or port.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [adminClient()],
})
