import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { LoginForm } from "@/components/auth/LoginForm"
import { LoginShowcase } from "@/components/auth/LoginShowcase"
import { BotanicalSprig } from "@/components/home/BotanicalDecor"
import { Logo } from "@/components/shared/Logo"
import { loginContent } from "@/constants/auth"
import { routes } from "@/constants/navigation"
import { auth } from "@/lib/auth"
import { isGoogleAuthConfigured } from "@/lib/auth-providers"
import { getGoogleSignInErrorMessage } from "@/lib/auth-errors"
import { getRoleHomePath } from "@/lib/auth-roles"

export const metadata: Metadata = {
  title: loginContent.meta.title,
  description: loginContent.meta.description,
}

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Reads the current BetterAuth session for an already signed-in visitor.
 * A database outage must never take the login page down, so failures are
 * logged and treated as a signed-out visit.
 */
async function getExistingSession() {
  try {
    return await auth.api.getSession({ headers: await headers() })
  } catch (error) {
    console.error("Login page: unable to resolve the existing session.", error)
    return null
  }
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

  // Already signed in: send the visitor straight to the area for their role.
  if (session?.user) {
    redirect(getRoleHomePath(session.user.role))
  }

  // Any `?error=` on this route comes from the Google OAuth callback. Only a
  // fixed, pre-written message is shown — query text is never rendered.
  const errorParam = Array.isArray(params.error) ? params.error[0] : params.error
  const initialError = errorParam ? getGoogleSignInErrorMessage() : null

  return (
    <div className="min-h-svh bg-brand-cream lg:grid lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)]">
      <LoginShowcase />

      <main className="relative isolate flex min-h-svh flex-col overflow-hidden px-5 py-5 sm:px-8 sm:py-8 lg:px-8 lg:py-8 xl:px-12 2xl:px-16">
        {/* Soft organic shapes + botanical line art, echoing the homepage. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -top-28 -right-24 size-96 rounded-full bg-white/60" />
          <div className="absolute -bottom-32 -left-28 size-80 rounded-full bg-brand-border/35" />
          <BotanicalSprig className="absolute right-4 bottom-8 hidden w-28 rotate-12 text-brand-green/10 xl:block" />
        </div>

        <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col xl:max-w-[480px]">
          <header className="flex items-center justify-between gap-3">
            <Logo className="lg:hidden" />

            <Link
              href={routes.home}
              className="group ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-brand-green/80 transition-colors duration-200 hover:bg-white/70 hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green motion-reduce:transition-none"
            >
              <ArrowLeft
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
              />
              {loginContent.form.backToHomeLabel}
            </Link>
          </header>

          <div className="flex flex-1 flex-col justify-center py-5 sm:py-8 lg:py-6">
            <LoginForm
              googleEnabled={isGoogleAuthConfigured()}
              initialError={initialError}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
