/**
 * Maps BetterAuth client errors to user-facing copy. Only known, safe messages
 * are surfaced; everything else falls back to a generic explanation so raw
 * server details never reach the page.
 */

import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  TERMS_REQUIRED_MESSAGE,
} from "@/lib/auth-validation"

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
const GOOGLE_SIGN_UP_ERROR_MESSAGE =
  "We couldn't complete Google sign-up. Please try again or create an account with your email and password."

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

export function getGoogleSignUpErrorMessage(
  error?: AuthClientErrorLike | null
): string {
  if (error?.code === "BANNED_USER" && error.message) {
    return error.message
  }

  return GOOGLE_SIGN_UP_ERROR_MESSAGE
}

/** Field-level errors returned by BetterAuth that map onto registration inputs. */
export interface RegisterFieldErrors {
  fullName?: string
  email?: string
  phone?: string
  password?: string
  termsAccepted?: string
}

export interface SignUpErrorMapping {
  formError: string
  fieldErrors: RegisterFieldErrors
  /** Field that should receive focus after the error is rendered. */
  focusField?: keyof RegisterFieldErrors
}

export const SIGN_UP_FALLBACK_MESSAGE =
  "We couldn't create your account right now. Please try again in a moment."

const CREATE_ACCOUNT_RATE_LIMITED_MESSAGE =
  "Too many attempts. Please wait a moment and try again."
const DUPLICATE_EMAIL_FIELD_MESSAGE =
  "An account with this email already exists."
const DUPLICATE_EMAIL_FORM_MESSAGE =
  "An account with this email already exists. Try signing in instead."
const GENERIC_NAME_MESSAGE = "Please enter your full name."
const GENERIC_PHONE_MESSAGE = "Please enter a valid phone number (7–15 digits)."

/**
 * Converts a BetterAuth sign-up error into a safe form-level message plus
 * optional field-level messages. Server `message` text is only surfaced for
 * the custom validation codes defined by this application's BetterAuth hooks
 * and validators — never for arbitrary upstream errors.
 */
export function getSignUpErrorMapping(
  error: AuthClientErrorLike
): SignUpErrorMapping {
  switch (error.code) {
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "USER_ALREADY_EXISTS":
      return {
        formError: DUPLICATE_EMAIL_FORM_MESSAGE,
        fieldErrors: { email: DUPLICATE_EMAIL_FIELD_MESSAGE },
        focusField: "email",
      }
    case "INVALID_EMAIL":
      return {
        formError: "Please enter a valid email address.",
        fieldErrors: { email: "Please enter a valid email address." },
        focusField: "email",
      }
    case "PASSWORD_TOO_SHORT":
      return {
        formError: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
        fieldErrors: {
          password: `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
        },
        focusField: "password",
      }
    case "PASSWORD_TOO_LONG":
      return {
        formError: `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`,
        fieldErrors: {
          password: `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`,
        },
        focusField: "password",
      }
    case "INVALID_NAME": {
      const message = error.message || GENERIC_NAME_MESSAGE
      return {
        formError: message,
        fieldErrors: { fullName: message },
        focusField: "fullName",
      }
    }
    case "INVALID_PHONE": {
      const message = error.message || GENERIC_PHONE_MESSAGE
      return {
        formError: message,
        fieldErrors: { phone: message },
        focusField: "phone",
      }
    }
    case "TERMS_NOT_ACCEPTED": {
      const message = error.message || TERMS_REQUIRED_MESSAGE
      return {
        formError: message,
        fieldErrors: { termsAccepted: message },
        focusField: "termsAccepted",
      }
    }
    case "VALIDATION_ERROR": {
      // Raised by this application's own additional-field validators.
      const message = error.message ?? ""
      if (/phone/i.test(message)) {
        return {
          formError: message,
          fieldErrors: { phone: message },
          focusField: "phone",
        }
      }
      if (/terms|privacy|accept/i.test(message)) {
        return {
          formError: message,
          fieldErrors: { termsAccepted: message },
          focusField: "termsAccepted",
        }
      }
      return { formError: SIGN_UP_FALLBACK_MESSAGE, fieldErrors: {} }
    }
    case "EMAIL_PASSWORD_SIGN_UP_DISABLED":
      return {
        formError:
          "Account creation with email is currently unavailable. Please try again later or continue with Google.",
        fieldErrors: {},
      }
  }

  if (error.status === 429) {
    return {
      formError: CREATE_ACCOUNT_RATE_LIMITED_MESSAGE,
      fieldErrors: {},
    }
  }

  return { formError: SIGN_UP_FALLBACK_MESSAGE, fieldErrors: {} }
}
