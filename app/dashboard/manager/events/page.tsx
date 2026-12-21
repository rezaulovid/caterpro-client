import type { Metadata } from "next"

import { ManagerEventsView } from "@/components/manager/events/ManagerEventsView"

export const dynamic = "force-dynamic"
export const metadata: Metadata = {
  title: "Events",
  description:
    "Progress confirmed catering events through preparation, in progress and completion.",
}

/** `/dashboard/manager/events` — confirmed events workflow. */
export default function ManagerEventsPage() {
  return <ManagerEventsView />
}
