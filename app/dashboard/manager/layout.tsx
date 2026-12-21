import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { ManagerShell } from "@/components/manager/ui/ManagerShell"
import { getRoleHomePath, normalizeUserRole } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

// The layout reads the BetterAuth session on every request.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: {
    default: "Manager Dashboard",
    template: "%s | CaterPro Manager",
  },
  description:
    "The CaterPro catering manager workspace for managing packages, booking requests, events, payments and the business profile.",
  robots: {
    index: false,
    follow: false,
  },
}

interface ManagerDashboardLayoutProps {
  children: React.ReactNode
}

/**
 * Server guard for every `/dashboard/manager/*` route. Signed-out visitors go
 * to the login page; signed-in non-managers are sent to the home page for
 * their own role. Every API call is independently authorised and scoped by
 * the Express backend through the `/api/manager` proxy.
 */
export default async function ManagerDashboardLayout({
  children,
}: ManagerDashboardLayoutProps) {
  const session = await getExistingSession()
  const user = session?.user

  if (!user) {
    redirect("/login")
  }

  if (normalizeUserRole(user.role) !== "catering_manager") {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <ManagerShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: "catering_manager",
      }}
    >
      {children}
    </ManagerShell>
  )
}
