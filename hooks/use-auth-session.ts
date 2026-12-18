"use client"

import { useCallback } from "react"

import { authClient } from "@/lib/auth-client"

export interface AuthUser {
  id: string
  name: string
  email: string
  image?: string | null
  /** Optional phone number captured at registration (BetterAuth additional field). */
  phone?: string | null
  /** BetterAuth admin-plugin role: `admin`, `catering_manager` or `customer`. */
  role?: string | null
}

export interface AuthSession {
  user: AuthUser | null
  /** True while the session is being resolved. */
  isPending: boolean
  signOut: () => Promise<void>
}

/**
 * Single authentication integration point for the navigation UI. Reads the real
 * BetterAuth session from the `/api/auth/*` handler so the Navbar, Footer and
 * mobile menu share one source of truth with the login page.
 */
export function useAuthSession(): AuthSession {
  const { data, isPending } = authClient.useSession()

  const signOut = useCallback(async () => {
    await authClient.signOut()
  }, [])

  return {
    user: data?.user ?? null,
    isPending,
    signOut,
  }
}
