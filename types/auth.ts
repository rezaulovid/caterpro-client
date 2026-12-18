/**
 * Application roles supported by CaterPro. These mirror the role values stored
 * by the BetterAuth admin plugin (`lib/auth.ts`).
 */
export type UserRole = "admin" | "catering_manager" | "customer"

/** Brand-showcase copy rendered by the shared auth split-screen panel. */
export interface AuthShowcaseContent {
  readonly badge: string
  readonly titleLines: readonly string[]
  readonly description: string
  readonly trustPoints: readonly string[]
  readonly image: {
    readonly src: string
    readonly alt: string
  }
}
