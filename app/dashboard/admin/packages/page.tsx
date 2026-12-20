import type { Metadata } from "next"

import { PackagesView } from "@/components/admin/packages/PackagesView"
import { hasSearchFlag, type SearchParamsRecord } from "@/lib/search-params"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Packages",
  description:
    "Review, edit, hide, feature and archive catering packages across CaterPro.",
}

interface AdminPackagesPageProps {
  searchParams: Promise<SearchParamsRecord>
}

/**
 * `/dashboard/admin/packages` — package catalogue moderation. `?new=1` (used by
 * the overview “Add Package” shortcut) highlights the explanation that packages
 * are created by approved catering managers.
 */
export default async function AdminPackagesPage({
  searchParams,
}: AdminPackagesPageProps) {
  const params = await searchParams
  return <PackagesView highlightNew={hasSearchFlag(params, "new")} />
}
