import type { Metadata } from "next"

import { PackagesView } from "@/components/customer/packages/PackagesView"
import { readCustomerSearchParam } from "@/lib/customer-format"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Explore Packages",
  description:
    "Browse published CaterPro catering packages, compare menus and request a booking.",
}

interface CustomerPackagesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** `/dashboard/customer/packages` — explore published packages and request bookings. */
export default async function CustomerPackagesPage({
  searchParams,
}: CustomerPackagesPageProps) {
  const params = await searchParams
  const initialSearch = readCustomerSearchParam(params, "search")

  return <PackagesView initialSearch={initialSearch} />
}
