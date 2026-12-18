"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react"

import { GoogleIcon } from "@/components/auth/GoogleIcon"
import {
  loginContent,
  REMEMBERED_EMAIL_STORAGE_KEY,
} from "@/constants/auth"
import { routes } from "@/constants/navigation"
import { authClient } from "@/lib/auth-client"
import {
  getGoogleSignInErrorMessage,
  getNetworkErrorMessage,
  getSignInErrorMessage,
} from "@/lib/auth-errors"
import { getRoleHomePath } from "@/lib/auth-roles"
import { cn } from "@/lib/utils"

const { form } = loginContent

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type PendingAction = "email" | "google" | null

interface FieldErrors {
  email?: string
  password?: string
}

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Please enter your email address."
  if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address."
  return undefined
}

function validatePassword(value: string): string | undefined {
  if (!value) return "Please enter your password."
  return undefined
}

/** Stores only the email address when "Remember Me" is checked. */
function persistRememberedEmail(email: string, remember: boolean) {
  try {
    if (remember) {
      window.localStorage.setItem(REMEMBERED_EMAIL_STORAGE_KEY, email)
    } else {
      window.localStorage.removeItem(REMEMBERED_EMAIL_STORAGE_KEY)
    }
  } catch {
    // Storage can be blocked (private mode, strict settings); remembering the
    // email is a convenience only, so failure is intentionally ignored.
  }
}

const fieldClassName = cn(
  "h-12 w-full rounded-xl border border-brand-border bg-brand-cream/70 text-[15px] text-brand-ink",
  "shadow-[inset_0_1px_2px_rgba(23,63,53,0.04)] outline-none",
  "transition-[border-color,background-color,box-shadow] duration-200 ease-out",
  "placeholder:text-brand-muted/80",
  "hover:border-brand-green/30",
  "focus:border-brand-green focus:bg-white focus:ring-4 focus:ring-brand-green/15",
  "disabled:cursor-not-allowed disabled:opacity-65",
  "aria-invalid:border-brand-terracotta aria-invalid:bg-brand-terracotta/5 aria-invalid:hover:border-brand-terracotta aria-invalid:focus:border-brand-terracotta aria-invalid:focus:ring-brand-terracotta/15",
  "motion-reduce:transition-none"
)

const labelClassName =
  "mb-2 block text-[13px] font-semibold tracking-[0.01em] text-brand-ink"

const fieldErrorClassName =
  "mt-2 flex items-start gap-1.5 text-[13px] leading-snug font-medium text-brand-ink"

const linkClassName =
  "rounded-sm font-semibold text-brand-terracotta-dark underline-offset-4 transition-colors duration-200 hover:text-brand-green hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green motion-reduce:transition-none"

export interface LoginFormProps {
  /** Google sign-in is only offered when the server has OAuth credentials. */
  googleEnabled: boolean
  /** Safe, pre-mapped message shown when an OAuth callback returns with an error. */
  initialError?: string | null
}

/**
 * CaterPro login form. Authenticates against the real BetterAuth handler
 * (`/api/auth/*`) with email/password or Google, validates fields locally,
 * shows loading and error states, and redirects to the destination for the
 * authenticated user's role.
 */
export function LoginForm({ googleEnabled, initialError }: LoginFormProps) {
  const router = useRouter()
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(initialError ?? null)
  const [pending, setPending] = useState<PendingAction>(null)

  // Pre-fill the email saved by a previous "Remember Me" sign-in.
  useEffect(() => {
    try {
      const remembered = window.localStorage.getItem(REMEMBERED_EMAIL_STORAGE_KEY)
      if (remembered) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from browser storage after hydration
        setEmail(remembered)
        setRememberMe(true)
      }
    } catch {
      // Ignore unavailable storage.
    }
  }, [])

  const isBusy = pending !== null
  const isEmailPending = pending === "email"
  const isGooglePending = pending === "google"

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setFormError(null)
  }

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
    clearFieldError("email")
  }

  const handleEmailBlur = () => {
    // Don't flag an empty field merely because focus moved through it; the
    // required error is shown on submit. Typed-but-invalid emails are caught here.
    if (!email.trim()) return
    setErrors((previous) => ({ ...previous, email: validateEmail(email) }))
  }

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value)
    clearFieldError("password")
  }

  const handlePasswordBlur = () => {
    if (!password) return
    setErrors((previous) => ({ ...previous, password: validatePassword(password) }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isBusy) return

    const normalizedEmail = email.trim()
    const nextErrors: FieldErrors = {
      email: validateEmail(normalizedEmail),
      password: validatePassword(password),
    }

    setErrors(nextErrors)
    setFormError(null)

    if (nextErrors.email || nextErrors.password) {
      if (nextErrors.email) {
        emailRef.current?.focus()
      } else {
        passwordRef.current?.focus()
      }
      return
    }

    setPending("email")

    try {
      const { data, error } = await authClient.signIn.email({
        email: normalizedEmail,
        password,
        rememberMe,
      })

      if (error) {
        setFormError(getSignInErrorMessage(error))
        setPending(null)
        return
      }

      if (!data?.user) {
        setFormError(
          "We couldn't sign you in right now. Please try again in a moment."
        )
        setPending(null)
        return
      }

      persistRememberedEmail(normalizedEmail, rememberMe)

      // The destination is derived from the server-issued role via a fixed
      // internal map, so user-controlled input can never redirect off-site.
      const destination = getRoleHomePath(data.user.role)
      router.replace(destination)
      // Keep the loading state active while the route transition completes.
    } catch (error) {
      console.error("Email sign-in request failed.", error)
      setFormError(getNetworkErrorMessage())
      setPending(null)
    }
  }

  const handleGoogleSignIn = async () => {
    if (isBusy || !googleEnabled) return

    setFormError(null)
    setPending("google")

    try {
      // After Google completes, BetterAuth returns to /login with a real
      // session; the server page then redirects by role. Failures come back
      // to /login?error=… and are mapped to a safe message.
      const { data, error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: routes.login,
        newUserCallbackURL: routes.login,
        errorCallbackURL: `${routes.login}?error=google`,
      })

      if (error) {
        setFormError(getGoogleSignInErrorMessage(error))
        setPending(null)
        return
      }

      if (data?.url && /^https?:\/\//i.test(data.url)) {
        window.location.assign(data.url)
        return
      }

      setFormError(getGoogleSignInErrorMessage())
      setPending(null)
    } catch (error) {
      console.error("Google sign-in request failed.", error)
      setFormError(getNetworkErrorMessage())
      setPending(null)
    }
  }

  return (
    <section aria-labelledby="login-heading">
      <div className="rounded-[1.75rem] border border-brand-border/70 bg-white p-5 shadow-[0_34px_60px_-38px_rgba(23,63,53,0.42)] sm:rounded-[2rem] sm:p-9 xl:p-10">
        <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-brand-terracotta-dark uppercase">
          <span aria-hidden="true" className="h-px w-6 bg-brand-terracotta/70" />
          {form.eyebrow}
        </p>

        <h1
          id="login-heading"
          className="mt-3 font-display text-[2rem] leading-[1.08] font-bold tracking-[-0.02em] text-brand-green sm:text-[2.35rem]"
        >
          {form.title}
        </h1>

        <p className="mt-3 text-[15px] leading-relaxed text-brand-ink/70">
          {form.description}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 sm:mt-7">
          {formError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl border border-brand-terracotta/30 bg-brand-terracotta/10 px-4 py-3 text-sm leading-relaxed text-brand-ink"
            >
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 size-[18px] shrink-0 text-brand-terracotta-dark"
              />
              <p>{formError}</p>
            </div>
          )}

          <div className="space-y-4 sm:space-y-5">
            {/* Email address */}
            <div>
              <label htmlFor="login-email" className={labelClassName}>
                {form.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
                />
                <input
                  ref={emailRef}
                  id="login-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={form.emailPlaceholder}
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  disabled={isBusy}
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  className={cn(fieldClassName, "pr-4 pl-11")}
                />
              </div>
              {errors.email && (
                <p id="login-email-error" className={fieldErrorClassName}>
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                  />
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className={labelClassName}>
                {form.passwordLabel}
              </label>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
                />
                <input
                  ref={passwordRef}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder={form.passwordPlaceholder}
                  value={password}
                  onChange={handlePasswordChange}
                  onBlur={handlePasswordBlur}
                  disabled={isBusy}
                  required
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  className={cn(fieldClassName, "pr-12 pl-11")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  disabled={isBusy}
                  aria-label={
                    showPassword ? form.hidePasswordLabel : form.showPasswordLabel
                  }
                  aria-pressed={showPassword}
                  aria-controls="login-password"
                  title={showPassword ? form.hidePasswordLabel : form.showPasswordLabel}
                  className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-brand-muted transition-colors duration-200 hover:bg-brand-green/10 hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-green disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="size-[18px]" />
                  ) : (
                    <Eye aria-hidden="true" className="size-[18px]" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="login-password-error" className={fieldErrorClassName}>
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                  />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>
          </div>

          {/* Remember me + forgot password */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <label
              htmlFor="login-remember"
              className="inline-flex cursor-pointer items-center gap-2.5 py-1 text-sm text-brand-ink/80 select-none"
            >
              <input
                id="login-remember"
                name="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
                disabled={isBusy}
                className="size-4 cursor-pointer accent-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:cursor-not-allowed"
              />
              {form.rememberMeLabel}
            </label>

            <Link
              href={routes.forgotPassword}
              className={cn(linkClassName, "py-1 text-sm")}
            >
              {form.forgotPasswordLabel}
            </Link>
          </div>

          <button
            type="submit"
            disabled={isBusy}
            aria-busy={isEmailPending}
            className={cn(
              "group/cta mt-6 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 sm:mt-7",
              "bg-brand-green text-[15px] font-semibold tracking-[0.01em] text-white",
              "shadow-[0_14px_28px_-16px_rgba(23,63,53,0.85)]",
              "transition-[background-color,box-shadow,transform,opacity] duration-200 ease-out",
              "hover:bg-brand-green-dark active:translate-y-px",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
              "disabled:cursor-wait disabled:opacity-80 disabled:active:translate-y-0 disabled:hover:bg-brand-green",
              "motion-reduce:transition-none"
            )}
          >
            {isEmailPending ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
                <span>{form.submittingLabel}</span>
              </>
            ) : (
              <>
                {form.submitLabel}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
                />
              </>
            )}
          </button>

          <div className="my-5 flex items-center gap-3.5 sm:my-6">
            <span aria-hidden="true" className="h-px flex-1 bg-brand-border" />
            <span className="text-xs font-medium tracking-[0.02em] text-brand-muted">
              {form.dividerLabel}
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-brand-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isBusy || !googleEnabled}
            aria-busy={isGooglePending}
            aria-describedby={!googleEnabled ? "google-unavailable-note" : undefined}
            className={cn(
              "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-brand-green/20 bg-white px-6",
              "text-[15px] font-semibold text-brand-ink",
              "shadow-[0_10px_24px_-20px_rgba(23,63,53,0.6)]",
              "transition-[border-color,background-color,transform,opacity] duration-200 ease-out",
              "hover:border-brand-green/40 hover:bg-brand-cream/70 active:translate-y-px",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
              "disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0 disabled:hover:border-brand-green/20 disabled:hover:bg-white",
              "motion-reduce:transition-none"
            )}
          >
            {isGooglePending ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin text-brand-green motion-reduce:animate-none"
              />
            ) : (
              <GoogleIcon className="size-[18px] shrink-0 text-brand-green" />
            )}
            <span>
              {isGooglePending ? form.googleSubmittingLabel : form.googleLabel}
            </span>
          </button>

          {!googleEnabled && (
            <p
              id="google-unavailable-note"
              className="mt-2.5 text-center text-xs leading-relaxed text-brand-muted"
            >
              {form.googleUnavailableNote}
            </p>
          )}

          {/* Announces async button states to assistive technology. */}
          <p role="status" aria-live="polite" className="sr-only">
            {isEmailPending
              ? "Signing in, please wait."
              : isGooglePending
                ? "Redirecting to Google, please wait."
                : ""}
          </p>
        </form>

        <div className="mt-6 border-t border-brand-border/80 pt-5 sm:mt-7 sm:pt-6">
          <p className="text-center text-sm text-brand-ink/75">
            {form.registerPrompt}{" "}
            <Link href={routes.register} className={linkClassName}>
              {form.registerLabel}
            </Link>
          </p>
        </div>
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-brand-muted sm:mt-6">
        <ShieldCheck
          aria-hidden="true"
          className="size-3.5 shrink-0 text-brand-green/70"
        />
        {form.secureNote}
      </p>
    </section>
  )
}
