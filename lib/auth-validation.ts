/**
 * Shared authentication form rules. Imported by both the browser forms and the
 * BetterAuth server configuration so the validation users see and the
 * validation the server enforces can never drift apart.
 */

export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 120
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128
export const PHONE_MIN_DIGITS = 7
export const PHONE_MAX_DIGITS = 15

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
/** Optional leading `+`, then digits with common separators only. */
const PHONE_ALLOWED_PATTERN = /^\+?[0-9][0-9\s().-]*$/

export const TERMS_REQUIRED_MESSAGE =
  "Please accept the Terms & Conditions and Privacy Policy to create an account."

/** Returns an error message for a full name, or `undefined` when valid. */
export function validateFullName(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Please enter your full name."
  if (trimmed.length < NAME_MIN_LENGTH) {
    return `Full name must be at least ${NAME_MIN_LENGTH} characters.`
  }
  if (trimmed.length > NAME_MAX_LENGTH) {
    return `Full name must be ${NAME_MAX_LENGTH} characters or fewer.`
  }
  return undefined
}

/** Returns an error message for an email address, or `undefined` when valid. */
export function validateEmailAddress(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Please enter your email address."
  if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address."
  return undefined
}

/** Trims a phone number and collapses repeated whitespace. */
export function normalizePhoneNumber(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

/**
 * Returns an error message for a phone number, or `undefined` when valid.
 * Accepts international formatting such as `+1 (555) 010-0199` and requires
 * between 7 and 15 digits (the E.164 maximum).
 */
export function validatePhoneNumber(value: string): string | undefined {
  const normalized = normalizePhoneNumber(value)
  if (!normalized) return "Please enter your phone number."

  const digits = normalized.replace(/\D/g, "")
  const isValid =
    PHONE_ALLOWED_PATTERN.test(normalized) &&
    digits.length >= PHONE_MIN_DIGITS &&
    digits.length <= PHONE_MAX_DIGITS

  if (!isValid) {
    return `Please enter a valid phone number (${PHONE_MIN_DIGITS}–${PHONE_MAX_DIGITS} digits).`
  }

  return undefined
}

/** Validates a new password against the BetterAuth password policy. */
export function validateNewPassword(value: string): string | undefined {
  if (!value) return "Please enter a password."
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`
  }
  return undefined
}

/** Confirms that the repeated password matches the first entry. */
export function validateConfirmPassword(
  password: string,
  confirmation: string
): string | undefined {
  if (!confirmation) return "Please confirm your password."
  if (confirmation !== password) return "Passwords do not match."
  return undefined
}

export type PasswordStrengthScore = 1 | 2 | 3 | 4

export interface PasswordStrength {
  score: PasswordStrengthScore
  label: string
}

/**
 * Advisory password strength for the strength meter. Passing the policy only
 * requires length; mixing character types increases the score.
 */
export function getPasswordStrength(password: string): PasswordStrength | null {
  if (!password) return null

  if (password.length < PASSWORD_MIN_LENGTH) {
    return { score: 1, label: "Too short" }
  }

  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)
  const variety = [hasMixedCase, hasNumber, hasSymbol].filter(Boolean).length

  if (password.length >= 12 && variety >= 3) {
    return { score: 4, label: "Strong" }
  }
  if (password.length >= 16 && variety >= 2) {
    return { score: 4, label: "Strong" }
  }
  if (variety >= 2) {
    return { score: 3, label: "Good" }
  }
  if (variety === 1 || password.length >= 12) {
    return { score: 2, label: "Fair" }
  }
  return { score: 1, label: "Weak" }
}
