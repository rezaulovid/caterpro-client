import type { Metadata } from "next"

import { ManagerOverviewView } from "@/components/manager/overview/ManagerOverviewView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Overview",
  description:
    "CaterPro catering manager overview: packages, booking requests, confirmed bookings, completed events, received revenue and upcoming events.",
}

/** `/dashboard/manager` — the catering manager overview. */
export default function ManagerOverviewPage() {
  return <ManagerOverviewView />
}
