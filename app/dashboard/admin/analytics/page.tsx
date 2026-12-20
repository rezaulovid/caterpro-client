import type { Metadata } from "next"

import { AnalyticsView } from "@/components/admin/analytics/AnalyticsView"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Analytics",
  description:
    "Revenue, booking activity, payment health and catering manager performance analytics.",
}

/** `/dashboard/admin/analytics` — headline KPIs and trends. */
export default function AdminAnalyticsPage() {
  return <AnalyticsView />
}
