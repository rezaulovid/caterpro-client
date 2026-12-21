import { createAuthClient } from "better-auth/react"
import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins"

import type { auth } from "@/lib/auth"

/**
 * BetterAuth browser client. Requests use the current origin because the auth
 * handler is served by this Next.js app; this keeps session cookies and OAuth
 * callbacks on the same host in local, preview, and production deployments.
 * The `inferAdditionalFields` plugin exposes the server's custom `user` fields
 * (`phone`, `termsAccepted`) to typed client calls such as `signUp.email`.
 */
export const authClient = createAuthClient({
  plugins: [adminClient(), jwtClient(), inferAdditionalFields<typeof auth>()],
})
export const { signIn, signUp, useSession } = authClient