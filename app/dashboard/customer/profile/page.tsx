import type { Metadata } from "next"

import { CustomerProfileView } from "@/components/customer/profile/CustomerProfileView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Profile",
  description:
    "Manage your personal information, profile photo and contact details on CaterPro.",
}

/** `/dashboard/customer/profile` — the signed-in customer's own profile. */
export default function CustomerProfilePage() {
  return <CustomerProfileView />
}
