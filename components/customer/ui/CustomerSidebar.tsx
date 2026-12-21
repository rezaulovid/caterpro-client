"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowUpRight,
  ChefHat,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
} from "lucide-react"

import {
  customerBrand,
  customerNavItems,
  customerRoutes,
} from "@/constants/customer"
import { useCustomerLogout } from "@/hooks/use-customer-logout"
import { cn } from "@/lib/utils"

function isNavActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  if (href === customerRoutes.overview) return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

export interface CustomerSidebarPanelProps {
  collapsed?: boolean
  onToggleCollapse?: () => void
  /** Called after a nav item or CTA is clicked (used to close mobile drawer). */
  onNavigate?: () => void
  variant?: "desktop" | "mobile"
}

/**
 * Forest-green customer sidebar shared by the collapsible desktop rail and the
 * mobile drawer. Lists Overview, Explore Packages, My Bookings, My Payments,
 * My Profile plus Back to Website and Logout.
 */
export function CustomerSidebarPanel({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  variant = "desktop",
}: CustomerSidebarPanelProps) {
  const pathname = usePathname()
  const { logout, pending } = useCustomerLogout()
  const isMobile = variant === "mobile"
  const showLabels = isMobile || !collapsed

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        className={cn(
          "flex items-center gap-2 px-5 pt-6 pb-5",
          !showLabels && "flex-col gap-3 px-3"
        )}
      >
        <Link
          href={customerRoutes.overview}
          onClick={onNavigate}
          aria-label="CaterPro Customer — Overview"
          className={cn(
            "group flex min-w-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-admin-orange/80 focus-visible:ring-offset-2 focus-visible:ring-offset-admin-forest",
            !showLabels && "justify-center"
          )}
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-admin-orange text-white shadow-[0_10px_22px_-12px_rgba(217,119,54,0.95)]">
            <ChefHat aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          {showLabels ? (
            <span className="min-w-0">
              <span className="block truncate font-display text-[1.45rem] leading-none font-bold tracking-[-0.01em] text-admin-cream">
                {customerBrand.name}
              </span>
              <span className="mt-1 block truncate text-[10px] font-medium tracking-[0.03em] text-[#a8c3b7]">
                {customerBrand.portalName}
              </span>
            </span>
          ) : null}
        </Link>

        {onToggleCollapse && !isMobile ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[#a8c3b7] transition-colors hover:bg-white/10 hover:text-admin-cream focus-visible:ring-2 focus-visible:ring-admin-orange/80 focus-visible:outline-none",
              !showLabels && "ml-0"
            )}
          >
            {collapsed ? (
              <ChevronsRight aria-hidden="true" className="size-4" />
            ) : (
              <ChevronsLeft aria-hidden="true" className="size-4" />
            )}
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Customer navigation"
        className={cn(
          "admin-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-4",
          !showLabels && "px-2.5"
        )}
      >
        <p
          className={cn(
            "mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-[#7fa294] uppercase",
            !showLabels && "sr-only"
          )}
        >
          My Workspace
        </p>
        <ul className="space-y-1">
          {customerNavItems.map((item) => {
            const active = isNavActive(pathname, item.href)
            const Icon = item.icon
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  title={showLabels ? undefined : item.label}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-admin-orange/80",
                    !showLabels && "justify-center px-0",
                    active
                      ? "bg-admin-forest-dark text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                      : "text-[#c3d7cd] hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-admin-orange"
                    />
                  ) : null}
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.9}
                    className={cn(
                      "size-[18px] shrink-0 transition-colors",
                      active
                        ? "text-white"
                        : "text-[#9cb9ac] group-hover:text-white"
                    )}
                  />
                  {showLabels ? (
                    <span className="truncate">{item.label}</span>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div
        className={cn(
          "space-y-1 border-t border-white/10 px-3 py-3",
          !showLabels && "px-2.5"
        )}
      >
        <Link
          href={customerRoutes.website}
          onClick={onNavigate}
          title={showLabels ? undefined : "Back to Website"}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#c3d7cd] transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-admin-orange/80 focus-visible:outline-none",
            !showLabels && "justify-center px-0"
          )}
        >
          <ArrowUpRight aria-hidden="true" className="size-[18px] shrink-0" />
          {showLabels ? <span>Back to Website</span> : null}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          disabled={pending}
          title={showLabels ? undefined : "Logout"}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#c3d7cd] transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-admin-orange/80 focus-visible:outline-none disabled:opacity-60",
            !showLabels && "justify-center px-0"
          )}
        >
          <LogOut aria-hidden="true" className="size-[18px] shrink-0" />
          {showLabels ? (
            <span>{pending ? "Signing out…" : "Logout"}</span>
          ) : null}
        </button>
      </div>
    </div>
  )
}

export interface CustomerSidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
}

/** Collapsible desktop sidebar (hidden below the `lg` breakpoint). */
export function CustomerSidebar({
  collapsed,
  onToggleCollapse,
}: CustomerSidebarProps) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col bg-admin-forest transition-[width] duration-200 ease-out lg:flex",
        collapsed ? "w-[84px]" : "w-[264px]"
      )}
    >
      <CustomerSidebarPanel
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
      />
    </aside>
  )
}
