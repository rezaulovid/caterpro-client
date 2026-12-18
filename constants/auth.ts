/**
 * Central copy and constants for the authentication pages. Components consume
 * these structures instead of hardcoding text or storage keys in JSX.
 */

/** Local storage key holding only the email address chosen via "Remember Me". */
export const REMEMBERED_EMAIL_STORAGE_KEY = "caterpro:remembered-email"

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
    trustPoints: [
      "Verified catering partners",
      "Fixed price per person",
      "Pay after service delivery",
    ],
    image: {
      src: "/images/home/hero-catering.jpg",
      alt: "Elegant banquet table set with floral centrepieces, glassware and plated table settings for a catered celebration",
    },
  },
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
    dividerLabel: "or continue with email",
    googleLabel: "Continue with Google",
    googleSubmittingLabel: "Connecting to Google…",
    googleUnavailableNote:
      "Google sign-in isn't configured in this environment yet. Please use your email and password.",
    registerPrompt: "Don't have an account?",
    registerLabel: "Register",
    backToHomeLabel: "Back to home",
    secureNote: "Secure sign-in powered by CaterPro",
  },
} as const
