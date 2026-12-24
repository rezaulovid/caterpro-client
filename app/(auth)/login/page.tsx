import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthPageShell } from "@/components/auth/AuthPageShell"
import { LoginForm } from "@/components/auth/LoginForm"
import { loginContent } from "@/constants/auth"
import { isGoogleAuthConfigured } from "@/lib/auth-providers"
import { getGoogleSignInErrorMessage } from "@/lib/auth-errors"
import { getRoleHomePath, getSafePostLoginDestination } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

// Rendered per request: the page reads the visitor's session and provider config.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: loginContent.meta.title,
  description: loginContent.meta.description,
}

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * CaterPro login page. A server component resolves any existing session (and
 * redirects it to the role's home) plus provider availability; the interactive
 * form is a client component wired to BetterAuth.
 */
export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [session, params] = await Promise.all([
    getExistingSession(),
    searchParams,
  ])

  const callbackParam = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl
  const postLoginDestination = getSafePostLoginDestination(callbackParam)

  // Already signed in: return to the selected package when coming from its
  // booking section, otherwise send the visitor to the area for their role.
  if (session?.user) {
    redirect(postLoginDestination ?? getRoleHomePath(session.user.role))
  }

  // Any `?error=` on this route comes from the Google OAuth callback. Only a
  // fixed, pre-written message is shown — query text is never rendered.
  const errorParam = Array.isArray(params.error) ? params.error[0] : params.error
  const reasonParam = Array.isArray(params.reason)
    ? params.reason[0]
    : params.reason
  const initialError =
    reasonParam === "session-expired"
      ? "Your session has expired. Please sign in again."
      : errorParam
        ? getGoogleSignInErrorMessage()
        : null

  return (
    <AuthPageShell
      showcase={loginContent.showcase}
      backToHomeLabel={loginContent.form.backToHomeLabel}
    >
      <LoginForm
        googleEnabled={isGoogleAuthConfigured()}
        initialError={initialError}
        callbackUrl={postLoginDestination}
      />
    </AuthPageShell>
  )
}
