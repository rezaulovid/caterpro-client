import type { Metadata } from "next"

import { SettingsView } from "@/components/admin/settings/SettingsView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Settings",
  description:
    "Manage your administrator account, sign out of the workspace and change your password.",
}

/** `/dashboard/admin/settings` — account, session and password settings. */
export default function AdminSettingsPage() {
  return <SettingsView />
}
