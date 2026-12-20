"use client"

import { ChefHat, Package, Sprout, UsersRound, type LucideIcon } from "lucide-react"

import { formatNumber } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { MonthlyCountPoint } from "@/types/admin"

import { Sparkline } from "../charts/Sparkline"
import { SectionCard } from "../ui/SectionCard"

export interface GrowthPanelProps {
  monthlyNewCustomers: readonly MonthlyCountPoint[]
  monthlyNewManagers: readonly MonthlyCountPoint[]
  monthlyNewPackages: readonly MonthlyCountPoint[]
  className?: string
}

interface GrowthSeries {
  label: string
  hint: string
  icon: LucideIcon
  color: string
  iconClass: string
  points: readonly MonthlyCountPoint[]
}

/** Small multiples for new customers, managers and packages per month. */
export function GrowthPanel({
  monthlyNewCustomers,
  monthlyNewManagers,
  monthlyNewPackages,
  className,
}: GrowthPanelProps) {
  const series: GrowthSeries[] = [
    {
      label: "New customers",
      hint: "Customer accounts created",
      icon: UsersRound,
      color: "#4a7fb5",
      iconClass: "bg-[#e9f1f8] text-[#3c6f9c]",
      points: monthlyNewCustomers,
    },
    {
      label: "New managers",
      hint: "Accounts promoted to manager",
      icon: ChefHat,
      color: "#d97736",
      iconClass: "bg-admin-orange-soft text-admin-orange",
      points: monthlyNewManagers,
    },
    {
      label: "New packages",
      hint: "Packages added by managers",
      icon: Package,
      color: "#35735f",
      iconClass: "bg-[#e9f2ed] text-[#35735f]",
      points: monthlyNewPackages,
    },
  ]

  return (
    <SectionCard
      title="Growth signals"
      description="Additions to the platform each month in the selected range."
      icon={Sprout}
      className={cn(className)}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      <ul className="space-y-3">
        {series.map((item) => {
          const Icon = item.icon
          const total = item.points.reduce((sum, point) => sum + point.count, 0)
          const values = item.points.map((point) => point.count)
          return (
            <li
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-admin-line/85 bg-admin-cream/25 px-3.5 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                    item.iconClass
                  )}
                >
                  <Icon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-admin-ink">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-admin-muted">
                    {item.hint}
                  </p>
                  <p className="mt-1 text-xs font-semibold tabular-nums text-admin-ink">
                    +{formatNumber(total)}{" "}
                    <span className="font-medium text-admin-muted">this period</span>
                  </p>
                </div>
              </div>
              <Sparkline
                values={values}
                color={item.color}
                width={132}
                height={40}
                className="h-10 w-24 shrink-0 sm:w-32"
              />
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
