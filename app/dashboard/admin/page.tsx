import type { Metadata } from "next"

import { OverviewView } from "@/components/admin/overview/OverviewView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Overview",
  description:
    "CaterPro admin dashboard overview: customers, catering managers, packages, bookings, completed events and revenue.",
}

/** `/dashboard/admin` — the administrator overview. */
export default function AdminOverviewPage() {
  return <OverviewView />
}
