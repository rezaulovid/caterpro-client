import type { Metadata } from "next"

import { ManagerPackagesView } from "@/components/manager/packages/ManagerPackagesView"
import { hasSearchFlag, type SearchParamsRecord } from "@/lib/search-params"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Packages",
  description:
    "Create, edit, hide and manage the catering packages your business offers on CaterPro.",
}

interface ManagerPackagesPageProps {
  searchParams: Promise<SearchParamsRecord>
}

/**
 * `/dashboard/manager/packages` — package catalogue management. `?new=1`
 * (used by the overview “Add New Package” quick action) opens the create
 * dialog immediately.
 */
export default async function ManagerPackagesPage({
  searchParams,
}: ManagerPackagesPageProps) {
  const params = await searchParams
  return <ManagerPackagesView highlightNew={hasSearchFlag(params, "new")} />
}
