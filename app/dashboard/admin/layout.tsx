import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AdminShell } from "@/components/admin/ui/AdminShell"
import { getRoleHomePath, normalizeUserRole } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

// The layout reads the BetterAuth session on every request.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | CaterPro Admin",
  },
  description:
    "The CaterPro administrator workspace for managing customers, catering managers, packages, categories, bookings, transactions and settings.",
  robots: {
    index: false,
    follow: false,
  },
}

interface AdminDashboardLayoutProps {
  children: React.ReactNode
}

/**
 * Server guard for every `/dashboard/admin/*` route. Signed-out visitors are
 * sent to the login page; signed-in non-admins are sent to the home page for
 * their own role. Only a verified administrator reaches the client shell, and
 * every API call is independently authorised by the Express backend through
 * the `/api/admin` proxy.
 */
export default async function AdminDashboardLayout({
  children,
}: AdminDashboardLayoutProps) {
  const session = await getExistingSession()
  const user = session?.user

  if (!user) {
    redirect("/login")
  }

  if (normalizeUserRole(user.role) !== "admin") {
    redirect(getRoleHomePath(user.role))
  }

  return (
    <AdminShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: "admin",
      }}
    >
      {children}
    </AdminShell>
  )
}
