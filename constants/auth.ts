import type { AuthShowcaseContent } from "@/types/auth"

/**
 * Central copy and constants for the authentication pages. Components consume
 * these structures instead of hardcoding text or storage keys in JSX.
 */

/** Local storage key holding only the email address chosen via "Remember Me". */
export const REMEMBERED_EMAIL_STORAGE_KEY = "caterpro:remembered-email"

const showcaseImage = {
  src: "/images/home/hero-catering.jpg",
  alt: "Elegant banquet table set with floral centrepieces, glassware and plated table settings for a catered celebration",
} as const

/** Homepage hero trust points, reused on the auth showcase panels. */
const showcaseTrustPoints = [
  "Verified catering partners",
  "Fixed price per person",
  "Pay after service delivery",
] as const

export const loginContent = {
  meta: {
    title: "Sign In",
    description:
      "Sign in to your CaterPro account to manage bookings, discover catering packages and connect with trusted catering partners.",
  },
  showcase: {
    badge: "Premium catering, thoughtfully arranged",
    titleLines: ["Exceptional Catering.", "Unforgettable Moments."],
    description:
      "Discover exceptional catering experiences for weddings, corporate events, birthdays and every special celebration.",
    trustPoints: showcaseTrustPoints,
    image: showcaseImage,
  } satisfies AuthShowcaseContent,
  form: {
    eyebrow: "CaterPro Account",
    title: "Welcome Back!",
    description: "Sign in to continue your CaterPro experience.",
    emailLabel: "Email Address",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    showPasswordLabel: "Show password",
    hidePasswordLabel: "Hide password",
    rememberMeLabel: "Remember Me",
    forgotPasswordLabel: "Forgot Password?",
    submitLabel: "Sign In",
    submittingLabel: "Signing in…",
    dividerLabel: "or continue with",
    googleLabel: "Continue with Google",
    googleSubmittingLabel: "Connecting to Google…",
    googleUnavailableNote:
      "Google sign-in is unavailable because GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not configured in the Next.js server environment. Configure them and restart the app, or use your email and password.",
    registerPrompt: "Don't have an account?",
    registerLabel: "Register",
    backToHomeLabel: "Back to home",
    secureNote: "Secure sign-in powered by CaterPro",
  },
} as const

export const registerContent = {
  meta: {
    title: "Create Account",
    description:
      "Create your CaterPro account to book trusted catering partners, manage your events and plan unforgettable celebrations.",
  },
  showcase: {
    badge: "Become part of CaterPro",
    titleLines: ["Join CaterPro.", "Create Unforgettable Moments."],
    description:
      "Discover exceptional catering experiences and become part of a community that makes every celebration special.",
    trustPoints: showcaseTrustPoints,
    image: showcaseImage,
  } satisfies AuthShowcaseContent,
  form: {
    eyebrow: "CaterPro Account",
    title: "Create Your Account",
    description: "Join CaterPro and start your journey today.",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "e.g. Alex Morgan",
    emailLabel: "Email Address",
    emailPlaceholder: "you@example.com",
    phoneLabel: "Phone Number",
    phonePlaceholder: "+1 (555) 010-0199",
    passwordLabel: "Password",
    passwordPlaceholder: "Create a password",
    passwordHint:
      "Use at least 8 characters with a mix of letters, numbers and symbols for a stronger password.",
    passwordStrengthLabel: "Password strength",
    confirmPasswordLabel: "Confirm Password",
    confirmPasswordPlaceholder: "Re-enter your password",
    showPasswordLabel: "Show password",
    hidePasswordLabel: "Hide password",
    showConfirmPasswordLabel: "Show confirm password",
    hideConfirmPasswordLabel: "Hide confirm password",
    termsPrefix: "I agree to the",
    termsLinkLabel: "Terms & Conditions",
    termsConjunction: "and",
    privacyLinkLabel: "Privacy Policy",
    submitLabel: "Create Account",
    submittingLabel: "Creating Account…",
    successLabel: "Account Created",
    successToast:
      "Your CaterPro account is ready. Taking you to your dashboard…",
    dividerLabel: "or continue with",
    googleLabel: "Continue with Google",
    googleSubmittingLabel: "Connecting to Google…",
    googleUnavailableNote:
      "Google sign-up is unavailable because GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are not configured in the Next.js server environment. Configure them and restart the app, or create an account with the form above.",
    signInPrompt: "Already have an account?",
    signInLabel: "Sign In",
    backToHomeLabel: "Back to home",
    secureNote: "Secure registration powered by CaterPro",
  },
} as const
