import type { Metadata } from "next"

import { ProfileForm } from "@/components/dashboard/admin/profile"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "Manage your personal information, profile photo, password and account preferences.",
}

/** `/dashboard/admin/profile` — the signed-in administrator's own profile. */
export default function AdminProfilePage() {
  return <ProfileForm />
}
