import { createAuthClient } from "better-auth/react"
import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins"

import type { auth } from "@/lib/auth"

/**
 * BetterAuth browser client. When `NEXT_PUBLIC_APP_URL` is not set, requests
 * target the current origin so sign-in works on any host or port. The
 * `inferAdditionalFields` plugin exposes the server's custom `user` fields
 * (`phone`, `termsAccepted`) to typed client calls such as `signUp.email`.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  plugins: [adminClient(), jwtClient(), inferAdditionalFields<typeof auth>()],
})
export const { signIn, signUp, useSession } = createAuthClient()