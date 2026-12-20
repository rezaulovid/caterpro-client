"use client"

import Link from "next/link"
import {
  ArrowUpRight,
  BadgeCheck,
  CircleX,
  Clock,
  Hourglass,
  ReceiptText,
  RotateCcw,
  type LucideIcon,
} from "lucide-react"

import { adminRoutes } from "@/constants/admin"
import { formatNumber, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type {
  AdminTransactionSummary,
  AwaitingPaymentSummary,
} from "@/types/admin"

import { SectionCard } from "../ui/SectionCard"

export interface TransactionHealthPanelProps {
  transactions: AdminTransactionSummary
  awaitingPayment: AwaitingPaymentSummary
  className?: string
}

interface HealthTile {
  label: string
  hint: string
  count: number
  amount: number
  icon: LucideIcon
  iconClass: string
}

/** Breakdown of payment attempts by gateway status plus the awaiting-payment backlog. */
export function TransactionHealthPanel({
  transactions,
  awaitingPayment,
  className,
}: TransactionHealthPanelProps) {
  const tiles: HealthTile[] = [
    {
      label: "Successful",
      hint: "Payments settled",
      count: transactions.successful.count,
      amount: transactions.successful.amount,
      icon: BadgeCheck,
      iconClass: "bg-[#e6f4ec] text-[#116b44]",
    },
    {
      label: "Pending",
      hint: "Awaiting confirmation",
      count: transactions.pending.count,
      amount: transactions.pending.amount,
      icon: Clock,
      iconClass: "bg-[#fdf3e1] text-[#9a5f12]",
    },
    {
      label: "Failed",
      hint: "Declined or abandoned",
      count: transactions.failed.count,
      amount: transactions.failed.amount,
      icon: CircleX,
      iconClass: "bg-[#fdeceb] text-[#b33838]",
    },
    {
      label: "Refunded",
      hint: "Returned to customers",
      count: transactions.refunded.count,
      amount: transactions.refunded.amount,
      icon: RotateCcw,
      iconClass: "bg-[#e9f1f8] text-[#2d5f8a]",
    },
  ]

  return (
    <SectionCard
      title="Transaction health"
      description="Every payment attempt recorded by the gateway, grouped by status."
      icon={ReceiptText}
      className={cn(className)}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
      action={
        <Link
          href={adminRoutes.transactions}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none"
        >
          Transactions
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => {
          const Icon = tile.icon
          return (
            <div
              key={tile.label}
              className="rounded-xl border border-admin-line bg-admin-cream/30 p-3.5"
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-full",
                    tile.iconClass
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                </span>
                <p className="text-xs font-semibold text-admin-ink">
                  {tile.label}
                </p>
              </div>
              <p className="mt-2.5 font-display text-xl leading-none font-bold text-admin-ink">
                {formatNumber(tile.count)}
              </p>
              <p className="mt-1 text-[11px] leading-snug tabular-nums text-admin-muted">
                {formatTaka(tile.amount)}
              </p>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex flex-col gap-2 rounded-xl border border-dashed border-admin-line bg-admin-cream/45 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Hourglass aria-hidden="true" className="size-4 shrink-0 text-admin-orange" />
          <div>
            <p className="text-xs font-semibold text-admin-ink">
              Completed events awaiting payment
            </p>
            <p className="text-[11px] text-admin-muted">
              {formatNumber(awaitingPayment.count)}{" "}
              {awaitingPayment.count === 1 ? "booking" : "bookings"} not yet paid
            </p>
          </div>
        </div>
        <p className="font-display text-lg leading-none font-bold whitespace-nowrap tabular-nums text-admin-ink">
          {formatTaka(awaitingPayment.amount)}
        </p>
      </div>
    </SectionCard>
  )
}
