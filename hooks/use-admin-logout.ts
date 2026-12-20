"use client"

import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { adminRoutes } from "@/constants/admin"
import { authClient } from "@/lib/auth-client"

/**
 * Ends the BetterAuth session and sends the administrator back to the login
 * page. The router refresh clears server-rendered admin data from the cache.
 */
export function useAdminLogout() {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  const logout = useCallback(async () => {
    if (pending) return
    setPending(true)
    try {
      await authClient.signOut()
    } catch (error) {
      console.error("Unable to sign out cleanly:", error)
    } finally {
      router.replace(adminRoutes.login)
      router.refresh()
      setPending(false)
    }
  }, [pending, router])

  return { logout, pending }
}
