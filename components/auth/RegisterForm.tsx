"use client"

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type RefObject,
} from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Check,
  CircleAlert,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react"

import { AuthToast } from "@/components/auth/AuthToast"
import { GoogleIcon } from "@/components/auth/GoogleIcon"
import { PasswordField } from "@/components/auth/PasswordField"
import {
  authDividerClassName,
  authFieldClassName,
  authFieldErrorClassName,
  authGoogleButtonClassName,
  authLabelClassName,
  authLinkClassName,
  authPrimaryButtonClassName,
} from "@/components/auth/form-styles"
import { registerContent } from "@/constants/auth"
import { routes } from "@/constants/navigation"
import { authClient } from "@/lib/auth-client"
import {
  SIGN_UP_FALLBACK_MESSAGE,
  getGoogleSignUpErrorMessage,
  getNetworkErrorMessage,
  getSignUpErrorMapping,
  type AuthClientErrorLike,
  type RegisterFieldErrors,
} from "@/lib/auth-errors"
import { getRoleHomePath } from "@/lib/auth-roles"
import {
  TERMS_REQUIRED_MESSAGE,
  getPasswordStrength,
  normalizePhoneNumber,
  validateConfirmPassword,
  validateEmailAddress,
  validateFullName,
  validateNewPassword,
  validatePhoneNumber,
  type PasswordStrengthScore,
} from "@/lib/auth-validation"
import { cn } from "@/lib/utils"

const { form } = registerContent

/** Lets the success toast register visually before the role redirect. */
const SUCCESS_REDIRECT_DELAY_MS = 900

type PendingAction = "email" | "google" | null

type RegisterField =
  | "fullName"
  | "email"
  | "phone"
  | "password"
  | "confirmPassword"
  | "termsAccepted"

type FieldErrors = RegisterFieldErrors & { confirmPassword?: string }

const FIELD_ORDER: readonly RegisterField[] = [
  "fullName",
  "email",
  "phone",
  "password",
  "confirmPassword",
  "termsAccepted",
]

const strengthBarColor: Record<PasswordStrengthScore, string> = {
  1: "bg-brand-terracotta-dark",
  2: "bg-brand-terracotta",
  3: "bg-brand-green/65",
  4: "bg-brand-green",
}

export interface RegisterFormProps {
  /** Google sign-up is only offered when the server has OAuth credentials. */
  googleEnabled: boolean
  /** Safe, pre-mapped message shown when an OAuth callback returns with an error. */
  initialError?: string | null
}

/**
 * CaterPro registration form. Creates accounts through the real BetterAuth
 * handler (`/api/auth/sign-up/email`) with email/password or Google. Validates
 * every field locally, mirrors the server-side rules, shows loading/success/
 * error feedback, and redirects to the destination for the account's role.
 * The `role` is never sent by the client; the server assigns `customer`.
 */
export function RegisterForm({ googleEnabled, initialError }: RegisterFormProps) {
  const router = useRouter()

  const fullNameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmPasswordRef = useRef<HTMLInputElement>(null)
  const termsRef = useRef<HTMLInputElement>(null)
  const redirectTimerRef = useRef<number | null>(null)

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(initialError ?? null)
  const [pending, setPending] = useState<PendingAction>(null)
  const [created, setCreated] = useState(false)

  // Clear the redirect timer if the visitor leaves before it fires.
  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current)
      }
    }
  }, [])

  const isBusy = pending !== null || created
  const isEmailPending = pending === "email" && !created
  const isGooglePending = pending === "google"
  const passwordStrength = getPasswordStrength(password)

  const fieldRefs: Record<RegisterField, RefObject<HTMLInputElement | null>> = {
    fullName: fullNameRef,
    email: emailRef,
    phone: phoneRef,
    password: passwordRef,
    confirmPassword: confirmPasswordRef,
    termsAccepted: termsRef,
  }

  const clearFieldError = (field: RegisterField) => {
    setErrors((previous) => {
      if (!previous[field]) return previous
      const next = { ...previous }
      delete next[field]
      return next
    })
    setFormError(null)
  }

  // Full name
  const handleFullNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setFullName(event.target.value)
    clearFieldError("fullName")
  }

  const handleFullNameBlur = () => {
    if (!fullName.trim()) return
    setErrors((previous) => ({
      ...previous,
      fullName: validateFullName(fullName),
    }))
  }

  // Email address
  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
    clearFieldError("email")
  }

  const handleEmailBlur = () => {
    if (!email.trim()) return
    setErrors((previous) => ({
      ...previous,
      email: validateEmailAddress(email),
    }))
  }

  // Phone number
  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPhone(event.target.value)
    clearFieldError("phone")
  }

  const handlePhoneBlur = () => {
    if (!phone.trim()) return
    setErrors((previous) => ({
      ...previous,
      phone: validatePhoneNumber(phone),
    }))
  }

  // Password
  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextPassword = event.target.value
    setPassword(nextPassword)
    setFormError(null)
    setErrors((previous) => {
      const next = { ...previous }
      delete next.password
      if (next.confirmPassword && confirmPassword) {
        const confirmationError = validateConfirmPassword(
          nextPassword,
          confirmPassword
        )
        if (confirmationError) {
          next.confirmPassword = confirmationError
        } else {
          delete next.confirmPassword
        }
      }
      return next
    })
  }

  const handlePasswordBlur = () => {
    if (!password) return
    setErrors((previous) => ({
      ...previous,
      password: validateNewPassword(password),
    }))
  }

  // Confirm password
  const handleConfirmPasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setConfirmPassword(event.target.value)
    clearFieldError("confirmPassword")
  }

  const handleConfirmPasswordBlur = () => {
    if (!confirmPassword) return
    setErrors((previous) => ({
      ...previous,
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }))
  }

  // Terms & Conditions
  const handleTermsChange = (event: ChangeEvent<HTMLInputElement>) => {
    setTermsAccepted(event.target.checked)
    if (event.target.checked) {
      clearFieldError("termsAccepted")
    }
  }

  const applySignUpError = (error: AuthClientErrorLike) => {
    const { formError: message, fieldErrors, focusField } = getSignUpErrorMapping(error)

    setErrors((previous) => ({ ...previous, ...fieldErrors }))
    setFormError(message)
    setPending(null)

    // Inputs are disabled while submitting, so focus once they are re-enabled.
    if (focusField) {
      window.requestAnimationFrame(() => {
        fieldRefs[focusField].current?.focus()
      })
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isBusy) return

    const nextErrors: FieldErrors = {
      fullName: validateFullName(fullName),
      email: validateEmailAddress(email),
      phone: validatePhoneNumber(phone),
      password: validateNewPassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      termsAccepted: termsAccepted ? undefined : TERMS_REQUIRED_MESSAGE,
    }

    setErrors(nextErrors)
    setFormError(null)

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field])
    if (firstInvalidField) {
      fieldRefs[firstInvalidField].current?.focus()
      return
    }

    setPending("email")

    try {
      // `role` is intentionally never sent: the server assigns every public
      // registration the least-privileged `customer` role.
      const { data, error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        phone: normalizePhoneNumber(phone),
        password,
        termsAccepted: true,
      })

      if (error) {
        applySignUpError(error)
        return
      }

      if (!data?.user) {
        setFormError(SIGN_UP_FALLBACK_MESSAGE)
        setPending(null)
        return
      }

      // The session is already set by BetterAuth. The destination is derived
      // from the server-issued role via a fixed internal map (never a URL
      // from the request), so redirects can never leave the application.
      const destination = getRoleHomePath(data.user.role)
      setCreated(true)
      redirectTimerRef.current = window.setTimeout(() => {
        router.replace(destination)
      }, SUCCESS_REDIRECT_DELAY_MS)
    } catch (error) {
      console.error("Registration request failed.", error)
      setFormError(getNetworkErrorMessage())
      setPending(null)
    }
  }

  const handleGoogleSignUp = async () => {
    if (isBusy || !googleEnabled) return

    setFormError(null)
    setPending("google")

    try {
      // After Google completes, BetterAuth returns to /register with a real
      // session; the server page then redirects by role. Failures come back
      // to /register?error=… and are mapped to a safe message.
      const { data, error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: routes.register,
        newUserCallbackURL: routes.register,
        errorCallbackURL: `${routes.register}?error=google`,
      })

      if (error) {
        setFormError(getGoogleSignUpErrorMessage(error))
        setPending(null)
        return
      }

      if (data?.url && /^https?:\/\//i.test(data.url)) {
        window.location.assign(data.url)
        return
      }

      setFormError(getGoogleSignUpErrorMessage())
      setPending(null)
    } catch (error) {
      console.error("Google sign-up request failed.", error)
      setFormError(getNetworkErrorMessage())
      setPending(null)
    }
  }

  return (
    <>
      <section aria-labelledby="register-heading">
        <div className="rounded-[1.75rem] border border-brand-border/70 bg-white p-5 shadow-[0_34px_60px_-38px_rgba(23,63,53,0.42)] sm:rounded-[2rem] sm:p-9 xl:p-10">
          <p className="flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.16em] text-brand-terracotta-dark uppercase">
            <span aria-hidden="true" className="h-px w-6 bg-brand-terracotta/70" />
            {form.eyebrow}
          </p>

          <h1
            id="register-heading"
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
              {/* Full name */}
              <div>
                <label htmlFor="register-full-name" className={authLabelClassName}>
                  {form.fullNameLabel}
                </label>
                <div className="relative">
                  <UserRound
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    ref={fullNameRef}
                    id="register-full-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder={form.fullNamePlaceholder}
                    value={fullName}
                    onChange={handleFullNameChange}
                    onBlur={handleFullNameBlur}
                    disabled={isBusy}
                    required
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? "register-full-name-error" : undefined
                    }
                    className={cn(authFieldClassName, "pr-4 pl-11")}
                  />
                </div>
                {errors.fullName && (
                  <p id="register-full-name-error" className={authFieldErrorClassName}>
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                    />
                    <span>{errors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Email address */}
              <div>
                <label htmlFor="register-email" className={authLabelClassName}>
                  {form.emailLabel}
                </label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    ref={emailRef}
                    id="register-email"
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
                    aria-describedby={errors.email ? "register-email-error" : undefined}
                    className={cn(authFieldClassName, "pr-4 pl-11")}
                  />
                </div>
                {errors.email && (
                  <p id="register-email-error" className={authFieldErrorClassName}>
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                    />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Phone number */}
              <div>
                <label htmlFor="register-phone" className={authLabelClassName}>
                  {form.phoneLabel}
                </label>
                <div className="relative">
                  <Phone
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    ref={phoneRef}
                    id="register-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={form.phonePlaceholder}
                    value={phone}
                    onChange={handlePhoneChange}
                    onBlur={handlePhoneBlur}
                    disabled={isBusy}
                    required
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "register-phone-error" : undefined}
                    className={cn(authFieldClassName, "pr-4 pl-11")}
                  />
                </div>
                {errors.phone && (
                  <p id="register-phone-error" className={authFieldErrorClassName}>
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                    />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>

              {/* Password + strength meter */}
              <div>
                <PasswordField
                  id="register-password"
                  name="password"
                  label={form.passwordLabel}
                  placeholder={form.passwordPlaceholder}
                  autoComplete="new-password"
                  value={password}
                  onChange={handlePasswordChange}
                  onBlur={handlePasswordBlur}
                  disabled={isBusy}
                  error={errors.password}
                  inputRef={passwordRef}
                  describedBy={
                    passwordStrength ? "register-password-strength" : undefined
                  }
                  showPassword={showPassword}
                  onToggleVisibility={() => setShowPassword((visible) => !visible)}
                  showLabel={form.showPasswordLabel}
                  hideLabel={form.hidePasswordLabel}
                />

                {passwordStrength && (
                  <div id="register-password-strength" className="mt-2.5">
                    <div className="flex items-center gap-3">
                      <div
                        role="img"
                        aria-label={`${form.passwordStrengthLabel}: ${passwordStrength.label}`}
                        className="grid flex-1 grid-cols-4 gap-1.5"
                      >
                        {([1, 2, 3, 4] as const).map((level) => (
                          <span
                            key={level}
                            aria-hidden="true"
                            className={cn(
                              "h-1.5 rounded-full transition-colors duration-200 motion-reduce:transition-none",
                              level <= passwordStrength.score
                                ? strengthBarColor[passwordStrength.score]
                                : "bg-brand-border"
                            )}
                          />
                        ))}
                      </div>
                      <span
                        aria-live="polite"
                        className="min-w-14 text-right text-xs font-semibold text-brand-ink/75"
                      >
                        {passwordStrength.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">
                      {form.passwordHint}
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <PasswordField
                id="register-confirm-password"
                name="confirmPassword"
                label={form.confirmPasswordLabel}
                placeholder={form.confirmPasswordPlaceholder}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={handleConfirmPasswordChange}
                onBlur={handleConfirmPasswordBlur}
                disabled={isBusy}
                error={errors.confirmPassword}
                inputRef={confirmPasswordRef}
                showPassword={showConfirmPassword}
                onToggleVisibility={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                showLabel={form.showConfirmPasswordLabel}
                hideLabel={form.hideConfirmPasswordLabel}
              />
            </div>

            {/* Terms & Conditions + Privacy Policy */}
            <div className="mt-5">
              <div className="flex items-start gap-2.5">
                <input
                  ref={termsRef}
                  id="register-terms"
                  name="termsAccepted"
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={handleTermsChange}
                  disabled={isBusy}
                  required
                  aria-invalid={Boolean(errors.termsAccepted)}
                  aria-describedby={
                    errors.termsAccepted ? "register-terms-error" : undefined
                  }
                  className="mt-0.5 size-4 shrink-0 cursor-pointer accent-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green disabled:cursor-not-allowed aria-invalid:outline aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-brand-terracotta"
                />
                <label
                  htmlFor="register-terms"
                  className="cursor-pointer text-sm leading-relaxed text-brand-ink/80 select-none"
                >
                  {form.termsPrefix}{" "}
                  <Link
                    href={routes.terms}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className={authLinkClassName}
                  >
                    {form.termsLinkLabel}
                  </Link>{" "}
                  {form.termsConjunction}{" "}
                  <Link
                    href={routes.privacyPolicy}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => event.stopPropagation()}
                    className={authLinkClassName}
                  >
                    {form.privacyLinkLabel}
                  </Link>
                  .
                </label>
              </div>
              {errors.termsAccepted && (
                <p id="register-terms-error" className={authFieldErrorClassName}>
                  <CircleAlert
                    aria-hidden="true"
                    className="mt-px size-3.5 shrink-0 text-brand-terracotta-dark"
                  />
                  <span>{errors.termsAccepted}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              aria-busy={isEmailPending}
              className={cn(authPrimaryButtonClassName, "mt-6 sm:mt-7")}
            >
              {created ? (
                <>
                  <Check aria-hidden="true" className="size-4" />
                  <span>{form.successLabel}</span>
                </>
              ) : isEmailPending ? (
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

            <div className={authDividerClassName}>
              <span aria-hidden="true" className="h-px flex-1 bg-brand-border" />
              <span className="text-xs font-medium tracking-[0.02em] text-brand-muted">
                {form.dividerLabel}
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-brand-border" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={isBusy || !googleEnabled}
              aria-busy={isGooglePending}
              aria-describedby={!googleEnabled ? "google-unavailable-note" : undefined}
              className={authGoogleButtonClassName}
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
                ? "Creating your account, please wait."
                : isGooglePending
                  ? "Redirecting to Google, please wait."
                  : ""}
            </p>
          </form>

          <div className="mt-6 border-t border-brand-border/80 pt-5 sm:mt-7 sm:pt-6">
            <p className="text-center text-sm text-brand-ink/75">
              {form.signInPrompt}{" "}
              <Link href={routes.login} className={authLinkClassName}>
                {form.signInLabel}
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

      {created && <AuthToast message={form.successToast} />}
    </>
  )
}
