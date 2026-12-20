import type { Metadata } from "next"

import { ProfileView } from "@/components/admin/profile/ProfileView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "View and update your administrator name, photo, phone number and address.",
}

/** `/dashboard/admin/profile` — the signed-in administrator's own profile. */
export default function AdminProfilePage() {
  return <ProfileView />
}
