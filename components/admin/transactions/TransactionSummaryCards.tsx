import {
  BadgeCheck,
  CircleX,
  Clock,
  HandCoins,
  Hourglass,
  RotateCcw,
  type LucideIcon,
} from "lucide-react"

import { formatNumber, formatTaka } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminTransactionSummary } from "@/types/admin"

export interface TransactionSummaryCardsProps {
  summary: AdminTransactionSummary
}

interface SummaryTile {
  label: string
  value: string
  helper: string
  icon: LucideIcon
  iconClass: string
  /** Exact value for the native tooltip when the visible text is shortened. */
  title?: string
}

const ICON_STYLES = {
  forest: "bg-admin-forest-soft text-admin-forest",
  success: "bg-[#e6f4ec] text-[#116b44]",
  warning: "bg-[#fdf3e1] text-[#9a5f12]",
  danger: "bg-[#fdeceb] text-[#b33838]",
  info: "bg-[#e9f1f8] text-[#2d5f8a]",
  orange: "bg-admin-orange-soft text-admin-orange",
} as const

/**
 * Payment health at a glance. Counts and amounts come straight from the
 * gateway-backed transaction summary; nothing here is estimated.
 */
export function TransactionSummaryCards({
  summary,
}: TransactionSummaryCardsProps) {
  const tiles: SummaryTile[] = [
    {
      label: "Total Revenue Received",
      value: formatTaka(summary.revenueReceived),
      helper: `From ${formatNumber(summary.successfulTransactions)} paid ${
        summary.successfulTransactions === 1 ? "transaction" : "transactions"
      }, net of refunded transactions`,
      icon: HandCoins,
      iconClass: ICON_STYLES.forest,
      title: formatTaka(summary.revenueReceived),
    },
    {
      label: "Successful Transactions",
      value: formatNumber(summary.successful.count),
      helper: `${formatTaka(summary.successful.amount)} settled`,
      icon: BadgeCheck,
      iconClass: ICON_STYLES.success,
    },
    {
      label: "Pending Transactions",
      value: formatNumber(summary.pending.count),
      helper: `${formatTaka(summary.pending.amount)} awaiting confirmation`,
      icon: Clock,
      iconClass: ICON_STYLES.warning,
    },
    {
      label: "Failed Transactions",
      value: formatNumber(summary.failed.count),
      helper: `${formatTaka(summary.failed.amount)} declined or abandoned`,
      icon: CircleX,
      iconClass: ICON_STYLES.danger,
    },
    {
      label: "Refunded Transactions",
      value: formatNumber(summary.refunded.count),
      helper: `${formatTaka(summary.refunded.amount)} returned`,
      icon: RotateCcw,
      iconClass: ICON_STYLES.info,
    },
    {
      label: "Completed Bookings Awaiting Payment",
      value: formatNumber(summary.awaitingPayment.count),
      helper: `${formatTaka(summary.awaitingPayment.amount)} from completed events`,
      icon: Hourglass,
      iconClass: ICON_STYLES.orange,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
      {tiles.map((tile) => {
        const Icon = tile.icon
        return (
          <article
            key={tile.label}
            className="flex flex-col rounded-2xl border border-admin-line bg-admin-ivory p-5 shadow-admin-card transition-[border-color,box-shadow] duration-200 hover:border-admin-forest/20"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-admin-muted">
                {tile.label}
              </p>
              <span
                className={cn(
                  "inline-flex size-9 shrink-0 items-center justify-center rounded-full",
                  tile.iconClass
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p
              className="mt-3 font-display text-[1.55rem] leading-none font-bold tracking-[-0.01em] break-words tabular-nums text-admin-ink"
              title={tile.title}
            >
              {tile.value}
            </p>
            <p className="mt-2 text-[11px] leading-snug text-admin-muted">
              {tile.helper}
            </p>
          </article>
        )
      })}
    </div>
  )
}
