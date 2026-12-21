import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { CustomerShell } from "@/components/customer/ui/CustomerShell"
import { getRoleHomePath, normalizeUserRole } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

// The layout reads the BetterAuth session on every request.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: {
    default: "Customer Dashboard",
    template: "%s | CaterPro Customer",
  },
  description:
    "Your CaterPro customer workspace to explore catering packages, request bookings, track events, pay securely and manage your profile.",
  robots: {
    index: false,
    follow: false,
  },
}

interface CustomerDashboardLayoutProps {
  children: React.ReactNode
}

/**
 * Server guard for every `/dashboard/customer/*` route. Signed-out visitors
 * are sent to the login page; signed-in non-customers are sent to the home
 * page for their own role. Only a verified customer reaches the client shell,
 * and every API call is independently authorised by the Express backend
 * through the `/api/customer` proxy (JWT + customer role + record ownership).
 */
export default async function CustomerDashboardLayout({
  children,
}: CustomerDashboardLayoutProps) {
  const session = await getExistingSession()
  const user = session?.user

  if (!user) {
    redirect("/login")
  }

  if (normalizeUserRole(user.role) !== "customer") {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <CustomerShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: "customer",
      }}
    >
      {children}
    </CustomerShell>
  )
}
