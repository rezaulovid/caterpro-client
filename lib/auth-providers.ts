/**
 * Server-side helpers describing which authentication providers are actually
 * configured. Google is only offered when both OAuth credentials exist, so the
 * login page never shows a working button for an unconfigured provider.
 */

export interface GoogleProviderConfig {
  clientId: string
  clientSecret: string
  prompt: "select_account"
}

/** Returns the Google OAuth credentials, or `null` when they are incomplete. */
export function getGoogleProviderConfig(): GoogleProviderConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()

  if (!clientId || !clientSecret) return null

  return { clientId, clientSecret, prompt: "select_account" }
}

/** True when Google sign-in is fully configured on the server. */
export function isGoogleAuthConfigured(): boolean {
  return getGoogleProviderConfig() !== null
}
