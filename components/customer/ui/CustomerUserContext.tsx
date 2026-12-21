"use client"

import { createContext, useContext } from "react"

import type { CustomerSessionUser } from "@/types/customer"

const CustomerUserContext = createContext<CustomerSessionUser | null>(null)

export interface CustomerUserProviderProps {
  user: CustomerSessionUser
  children: React.ReactNode
}

/**
 * Shares the signed-in customer resolved on the server with client views so
 * greetings, avatars and profile screens always use the real account.
 */
export function CustomerUserProvider({
  user,
  children,
}: CustomerUserProviderProps) {
  return (
    <CustomerUserContext.Provider value={user}>
      {children}
    </CustomerUserContext.Provider>
  )
}

/** Returns the signed-in customer. Must be used under `CustomerUserProvider`. */
export function useCustomerUser(): CustomerSessionUser {
  const context = useContext(CustomerUserContext)
  if (!context) {
    throw new Error("useCustomerUser must be used within CustomerUserProvider")
  }
  return context
}
