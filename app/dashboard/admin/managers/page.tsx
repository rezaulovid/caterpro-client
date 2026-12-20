import type { Metadata } from "next"

import { ManagersView } from "@/components/admin/managers/ManagersView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Catering Managers",
  description:
    "Review catering manager applications, approve managers and manage account activation.",
}

/** `/dashboard/admin/managers` — manager approvals and account management. */
export default function AdminManagersPage() {
  return <ManagersView />
}
