import Link from "next/link"
import {
  ArrowUpRight,
  CalendarCheck,
  PackagePlus,
  Tags,
  UsersRound,
  Zap,
} from "lucide-react"

import { adminRoutes } from "@/constants/admin"

import { SectionCard } from "../ui/SectionCard"

const QUICK_ACTIONS = [
  {
    label: "Add Package",
    hint: "Open package moderation",
    href: `${adminRoutes.packages}?new=1`,
    icon: PackagePlus,
  },
  {
    label: "Add Category",
    hint: "Organise your menu",
    href: `${adminRoutes.categories}?new=1`,
    icon: Tags,
  },
  {
    label: "View Bookings",
    hint: "Monitor every event",
    href: adminRoutes.bookings,
    icon: CalendarCheck,
  },
  {
    label: "Manage Users",
    hint: "Roles and access",
    href: adminRoutes.customers,
    icon: UsersRound,
  },
] as const

/** Shortcut tiles for the most common admin tasks. */
export function QuickActionsPanel() {
  return (
    <SectionCard
      title="Quick actions"
      description="Jump straight to the tasks admins handle most."
      icon={Zap}
      bodyClassName="px-5 pt-4 pb-5 sm:px-6"
    >
      <div className="grid grid-cols-2 gap-3">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon
          return (
            <Link
              key={action.label}
              href={action.href}
              className="group flex flex-col gap-2.5 rounded-xl border border-admin-line bg-admin-cream/35 p-3.5 transition-colors outline-none hover:border-admin-forest/25 hover:bg-admin-forest-soft/70 focus-visible:ring-2 focus-visible:ring-admin-forest/25"
            >
              <span className="flex items-center justify-between">
                <span className="inline-flex size-9 items-center justify-center rounded-full bg-admin-ivory text-admin-forest shadow-[0_4px_10px_-6px_rgba(23,43,37,0.35)]">
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 text-admin-muted transition-colors group-hover:text-admin-orange"
                />
              </span>
              <span className="block">
                <span className="block text-[13px] leading-snug font-semibold text-admin-ink">
                  {action.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-admin-muted">
                  {action.hint}
                </span>
              </span>
            </Link>
          )
        })}
      </div>
    </SectionCard>
  )
}
