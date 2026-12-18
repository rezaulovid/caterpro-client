import { AuthShowcase } from "@/components/auth/AuthShowcase"
import { loginContent } from "@/constants/auth"

/**
 * Login split-screen showcase. Shares the exact layout and styling with the
 * registration showcase through `AuthShowcase`.
 */
export function LoginShowcase() {
  return <AuthShowcase content={loginContent.showcase} />
}
