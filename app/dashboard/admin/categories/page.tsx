import type { Metadata } from "next"

import { CategoriesView } from "@/components/admin/categories/CategoriesView"
import { hasSearchFlag, type SearchParamsRecord } from "@/lib/search-params"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Create, edit, activate and safely delete the occasion categories that group catering packages.",
}

interface AdminCategoriesPageProps {
  searchParams: Promise<SearchParamsRecord>
}

/**
 * `/dashboard/admin/categories` — occasion category management. `?new=1` (used
 * by the overview “Add Category” shortcut) opens the create dialog immediately.
 */
export default async function AdminCategoriesPage({
  searchParams,
}: AdminCategoriesPageProps) {
  const params = await searchParams
  return <CategoriesView openNew={hasSearchFlag(params, "new")} />
}
