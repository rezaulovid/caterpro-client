import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { getRoleHomePath } from "@/lib/auth-roles"
import { getExistingSession } from "@/lib/auth-session"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
}

/**
 * `/dashboard` — role-aware entry point. Sends each signed-in user to the home
 * of their own workspace (customer, catering manager or administrator) and
 * signed-out visitors to the login page.
 */
export default async function DashboardRedirectPage() {
  const session = await getExistingSession()
  const user = session?.user

  if (!user) {
    redirect("/login")
  }

  redirect(getRoleHomePath(user.role))
}
