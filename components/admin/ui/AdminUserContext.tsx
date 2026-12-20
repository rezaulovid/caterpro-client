"use client"

import { createContext, useContext } from "react"

import type { AdminSessionUser } from "@/types/admin"

const AdminUserContext = createContext<AdminSessionUser | null>(null)

export interface AdminUserProviderProps {
  user: AdminSessionUser
  children: React.ReactNode
}

/**
 * Shares the signed-in administrator resolved on the server with client
 * views. Views use it to guard self-targeted actions (for example, an admin
 * cannot change their own role or deactivate their own account).
 */
export function AdminUserProvider({ user, children }: AdminUserProviderProps) {
  return (
    <AdminUserContext.Provider value={user}>
      {children}
    </AdminUserContext.Provider>
  )
}

/** Returns the signed-in administrator. Must be used under `AdminUserProvider`. */
export function useAdminUser(): AdminSessionUser {
  const context = useContext(AdminUserContext)
  if (!context) {
    throw new Error("useAdminUser must be used within AdminUserProvider")
  }
  return context
}
