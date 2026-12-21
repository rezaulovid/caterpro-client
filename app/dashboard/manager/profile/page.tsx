import type { Metadata } from "next"

import { ManagerProfileView } from "@/components/manager/profile/ManagerProfileView"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Business Profile",
  description:
    "Manage your catering business profile and personal contact information.",
}

/** `/dashboard/manager/profile` — business and personal profile settings. */
export default function ManagerProfilePage() {
  return <ManagerProfileView />
}
