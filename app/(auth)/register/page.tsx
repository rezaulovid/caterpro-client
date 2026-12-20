import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthPageShell } from "@/components/auth/AuthPageShell"
import { RegisterForm } from "@/components/auth/RegisterForm"
import { registerContent } from "@/constants/auth"
import { isGoogleAuthConfigured } from "@/lib/auth-providers"
import { getGoogleSignUpErrorMessage } from "@/lib/auth-errors"
import { getRoleHomePath } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

// Rendered per request: the page reads the visitor's session and provider config.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: registerContent.meta.title,
  description: registerContent.meta.description,
}

interface RegisterPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * CaterPro registration page. A server component resolves any existing
 * session (and redirects it to the role's home) plus provider availability;
 * the interactive form is a client component wired to BetterAuth.
 */
export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const [session, params] = await Promise.all([
    getExistingSession(),
    searchParams,
  ])

  // Already signed in: send the visitor straight to the area for their role.
  if (session?.user) {
    redirect(getRoleHomePath(session.user.role))
  }

  // Any `?error=` on this route comes from the Google OAuth callback. Only a
  // fixed, pre-written message is shown — query text is never rendered.
  const errorParam = Array.isArray(params.error) ? params.error[0] : params.error
  const initialError = errorParam ? getGoogleSignUpErrorMessage() : null

  return (
    <AuthPageShell
      showcase={registerContent.showcase}
      backToHomeLabel={registerContent.form.backToHomeLabel}
      contentWidthClassName="max-w-[460px] xl:max-w-[520px]"
    >
      <RegisterForm
        googleEnabled={isGoogleAuthConfigured()}
        initialError={initialError}
      />
    </AuthPageShell>
  )
}
