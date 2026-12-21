"use client"

import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"

import { customerRoutes } from "@/constants/customer"
import { authClient } from "@/lib/auth-client"

/**
 * Ends the BetterAuth session and sends the customer back to the login page.
 * The router refresh clears server-rendered dashboard data from the cache.
 */
export function useCustomerLogout() {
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
      router.replace(customerRoutes.login)
      router.refresh()
      setPending(false)
    }
  }, [pending, router])

  return { logout, pending }
}
