"use client"

import Link from "next/link"
import { RefreshCw, UtensilsCrossed } from "lucide-react"

import { AdminButton, adminButtonVariants } from "@/components/admin/ui/Button"
import { customerRoutes } from "@/constants/customer"
import { cn } from "@/lib/utils"

export interface OverviewWelcomeProps {
  name: string
  refreshing?: boolean
  onRefresh: () => void
}

/** Greeting + primary actions shown at the top of the customer overview. */
export function OverviewWelcome({
  name,
  refreshing = false,
  onRefresh,
}: OverviewWelcomeProps) {
  const firstName = name.trim().split(/\s+/)[0] || "there"

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[11px] font-bold tracking-[0.18em] text-admin-orange uppercase">
          Customer Dashboard
        </p>
        <h1 className="mt-1 font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.01em] text-admin-ink sm:text-[2.1rem]">
          Welcome back, {firstName}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-admin-muted">
          Track your catering requests, follow every event as it progresses and
          keep your payments in one place.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AdminButton
          variant="secondary"
          size="md"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            aria-hidden="true"
            className={cn("size-4", refreshing && "animate-spin")}
          />
          Refresh
        </AdminButton>
        <Link
          href={customerRoutes.packages}
          className={cn(adminButtonVariants({ variant: "primary", size: "md" }))}
        >
          <UtensilsCrossed aria-hidden="true" className="size-4" />
          Explore Packages
        </Link>
      </div>
    </div>
  )
}
