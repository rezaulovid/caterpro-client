/**
 * Maps BetterAuth client errors to user-facing copy. Only known, safe messages
 * are surfaced; everything else falls back to a generic explanation so raw
 * server details never reach the page.
 */

export interface AuthClientErrorLike {
  code?: string | null
  message?: string | null
  status?: number | null
}

const INVALID_CREDENTIALS_MESSAGE =
  "Incorrect email or password. Please double-check your details and try again."
const RATE_LIMITED_MESSAGE =
  "Too many sign-in attempts. Please wait a moment and try again."
const SERVER_ERROR_MESSAGE =
  "We couldn't sign you in right now. Please try again in a moment."
const GOOGLE_ERROR_MESSAGE =
  "We couldn't complete Google sign-in. Please try again or sign in with your email and password."

export function getSignInErrorMessage(error: AuthClientErrorLike): string {
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
    case "USER_NOT_FOUND":
      return INVALID_CREDENTIALS_MESSAGE
    case "EMAIL_NOT_VERIFIED":
      return "Please verify your email address before signing in."
    case "BANNED_USER":
      return (
        error.message ||
        "Your account has been suspended. Please contact CaterPro support for help."
      )
  }

  if (error.status === 401 || error.status === 400) {
    return INVALID_CREDENTIALS_MESSAGE
  }

  if (error.status === 429) {
    return RATE_LIMITED_MESSAGE
  }

  if (error.status === 403) {
    return (
      error.message ||
      "You don't have permission to sign in with this account. Please contact CaterPro support."
    )
  }

  if (typeof error.status === "number" && error.status >= 500) {
    return SERVER_ERROR_MESSAGE
  }

  return SERVER_ERROR_MESSAGE
}

/** Message shown when the network request itself fails or a social sign-in errors. */
export function getNetworkErrorMessage(): string {
  return "We couldn't reach the CaterPro server. Check your connection and try again."
}

export function getGoogleSignInErrorMessage(
  error?: AuthClientErrorLike | null
): string {
  if (error?.code === "BANNED_USER" && error.message) {
    return error.message
  }

  return GOOGLE_ERROR_MESSAGE
}
