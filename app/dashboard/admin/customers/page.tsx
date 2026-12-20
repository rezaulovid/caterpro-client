import type { Metadata } from "next"

import { CustomersView } from "@/components/admin/customers/CustomersView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Customers",
  description:
    "Search CaterPro users, review booking history and manage account roles.",
}

/** `/dashboard/admin/customers` — user directory and role management. */
export default function AdminCustomersPage() {
  return <CustomersView />
}
