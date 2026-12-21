"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useCallback, useRef, useState, type FormEvent } from "react"
import {
  Bell,
  CalendarCheck,
  CalendarRange,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Store,
  UserRound,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { StatusBadge } from "@/components/admin/ui/StatusBadge"
import { useToast } from "@/components/admin/ui/Toast"
import { managerBrand, managerNavItems, managerRoutes } from "@/constants/manager"
import { useAdminLogout } from "@/hooks/use-admin-logout"
import { useClickOutside } from "@/hooks/use-click-outside"
import { useManagerQuery } from "@/hooks/use-manager-api"
import { formatRelativeTime } from "@/lib/admin-format"
import { getErrorMessage } from "@/lib/manager-api"
import {
  markAllManagerNotificationsRead,
  markManagerNotificationRead,
} from "@/services/manager/manager.service"
import type {
  AdminNotification,
  NotificationListResponse,
} from "@/types/admin"
import type { ManagerSessionUser } from "@/types/manager"
import { cn } from "@/lib/utils"

interface SearchDestination {
  label: string
  description: string
  href: string
  icon: LucideIcon
}

const SEARCH_DESTINATIONS: SearchDestination[] = [
  {
    label: "packages",
    description: "Find your packages by name, category or description",
    href: managerRoutes.packages,
    icon: Package,
  },
  {
    label: "booking requests",
    description: "Find bookings by number, customer or package",
    href: managerRoutes.bookings,
    icon: CalendarCheck,
  },
  {
    label: "events",
    description: "Find confirmed events by customer or package",
    href: managerRoutes.events,
    icon: CalendarRange,
  },
  {
    label: "payments",
    description: "Find transactions by ID, booking or customer",
    href: managerRoutes.payments,
    icon: Wallet,
  },
]

function NotificationTypeIcon({ type }: { type: string }) {
  const Icon: LucideIcon = type.includes("payment")
    ? Wallet
    : type.includes("booking") || type.includes("event")
      ? CalendarCheck
      : type.includes("account")
        ? UserRound
        : Bell
  return <Icon aria-hidden="true" className="size-3.5" />
}

export interface ManagerHeaderProps {
  user: ManagerSessionUser
  onOpenMobile: () => void
}

/**
 * Sticky manager header: mobile menu trigger, global quick search, live
 * notification centre with unread badge and the manager profile menu.
 */
export function ManagerHeader({ user, onOpenMobile }: ManagerHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const { logout, pending: logoutPending } = useAdminLogout()
  const currentSection =
    pathname === managerRoutes.profile
      ? "Business Profile"
      : (managerNavItems.find(
          (item) =>
            pathname === item.href || pathname.startsWith(`${item.href}/`)
        )?.label ?? "Overview")

  /* ----------------------------- Quick search ---------------------------- */
  const [searchValue, setSearchValue] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  useClickOutside(searchRef, closeSearch, searchOpen)

  const trimmedSearch = searchValue.trim()
  const searchResults = trimmedSearch
    ? SEARCH_DESTINATIONS.map((destination) => ({
        ...destination,
        href: `${destination.href}?search=${encodeURIComponent(trimmedSearch)}`,
      }))
    : []

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const primary = searchResults[0]
    if (!primary) return
    router.push(primary.href)
    setSearchOpen(false)
    setSearchValue("")
  }

  /* ---------------------------- Notifications ---------------------------- */
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notificationsRef = useRef<HTMLDivElement>(null)
  const closeNotifications = useCallback(() => setNotificationsOpen(false), [])
  useClickOutside(notificationsRef, closeNotifications, notificationsOpen)

  const notificationsQuery = useManagerQuery<NotificationListResponse>(
    "/notifications?page=1&limit=6",
    { raw: true }
  )
  const [markingAll, setMarkingAll] = useState(false)
  const [markingId, setMarkingId] = useState<string | null>(null)

  const notifications = notificationsQuery.data?.data ?? []
  const unreadCount = notificationsQuery.data?.unreadCount ?? 0

  const handleMarkAll = async () => {
    if (markingAll) return
    setMarkingAll(true)
    try {
      const result = await markAllManagerNotificationsRead()
      notificationsQuery.refresh()
      toast({
        title:
          result.modified > 0
            ? "Notifications marked as read"
            : "You're all caught up",
        variant: "success",
      })
    } catch (error) {
      toast({
        title: "Couldn’t update notifications",
        description: getErrorMessage(error),
        variant: "error",
      })
    } finally {
      setMarkingAll(false)
    }
  }

  const handleMarkOne = async (notification: AdminNotification) => {
    if (notification.isRead || markingId) return
    setMarkingId(notification.id)
    try {
      await markManagerNotificationRead(notification.id)
      notificationsQuery.refresh()
    } catch (error) {
      toast({
        title: "Couldn’t mark the notification as read",
        description: getErrorMessage(error),
        variant: "error",
      })
    } finally {
      setMarkingId(null)
    }
  }

  /* ---------------------------- Profile menu ----------------------------- */
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const closeProfile = useCallback(() => setProfileOpen(false), [])
  useClickOutside(profileRef, closeProfile, profileOpen)

  return (
    <header className="sticky top-0 z-30 border-b border-admin-line bg-admin-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-admin-ivory/85">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-admin-ink transition-colors hover:bg-admin-cream focus-visible:ring-4 focus-visible:ring-admin-forest/15 focus-visible:outline-none lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>

        <div className="min-w-0 max-w-[132px] shrink-0 sm:max-w-[180px]">
          <p className="truncate text-[12px] font-semibold text-admin-ink sm:text-[13px]">
            {managerBrand.workspace}
          </p>
          <nav
            aria-label="Breadcrumb"
            className="hidden text-[10px] text-admin-muted sm:block"
          >
            <ol className="flex min-w-0 items-center gap-1">
              <li>
                <Link
                  href={managerRoutes.overview}
                  className="rounded-sm hover:text-admin-forest focus-visible:outline-2 focus-visible:outline-admin-forest"
                >
                  Dashboard
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li
                aria-current="page"
                className="truncate font-medium text-admin-ink"
              >
                {currentSection}
              </li>
            </ol>
          </nav>
        </div>

        {/* Quick search */}
        <div ref={searchRef} className="relative min-w-0 max-w-xl flex-1">
          <form onSubmit={handleSearchSubmit} role="search" className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-admin-muted"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => {
                setSearchValue(event.target.value)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setSearchOpen(false)
                  event.currentTarget.blur()
                }
              }}
              placeholder="Search packages, bookings, events…"
              aria-label="Search the manager dashboard"
              aria-controls="manager-quick-search-results"
              autoComplete="off"
              className="h-10 w-full rounded-full border border-admin-line bg-admin-cream/60 pr-4 pl-10 text-sm text-admin-ink placeholder:text-admin-muted/75 outline-none transition-[border-color,background-color,box-shadow] focus:border-admin-forest/35 focus:bg-admin-ivory focus:ring-4 focus:ring-admin-forest/10 [&::-webkit-search-cancel-button]:hidden"
            />
          </form>

          {searchOpen && trimmedSearch ? (
            <div
              id="manager-quick-search-results"
              className="absolute top-full left-0 z-50 mt-2 w-full min-w-[280px] overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory p-1.5 shadow-admin-pop"
            >
              <p className="px-3 pt-2 pb-1.5 text-[10px] font-bold tracking-[0.16em] text-admin-muted uppercase">
                Search “{trimmedSearch}”
              </p>
              <ul>
                {searchResults.map((result) => {
                  const Icon = result.icon
                  return (
                    <li key={result.label}>
                      <Link
                        href={result.href}
                        onClick={() => {
                          setSearchOpen(false)
                          setSearchValue("")
                        }}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-admin-cream focus-visible:bg-admin-cream focus-visible:outline-none"
                      >
                        <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[13px] font-semibold text-admin-ink">
                            Search {result.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-admin-muted">
                            {result.description}
                          </span>
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {/* Notification centre */}
          <div ref={notificationsRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((open) => !open)
                setProfileOpen(false)
              }}
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : "Notifications"
              }
              aria-haspopup="dialog"
              aria-expanded={notificationsOpen}
              className="relative inline-flex size-10 items-center justify-center rounded-full text-admin-ink transition-colors hover:bg-admin-cream focus-visible:ring-4 focus-visible:ring-admin-forest/15 focus-visible:outline-none"
            >
              <Bell aria-hidden="true" className="size-[19px]" strokeWidth={1.9} />
              {unreadCount > 0 ? (
                <span className="absolute top-1.5 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-admin-orange px-1 text-[10px] leading-none font-bold text-white ring-2 ring-admin-ivory">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </button>

            {notificationsOpen ? (
              <div
                role="dialog"
                aria-label="Notifications"
                className="fixed inset-x-3 top-[4.25rem] z-50 overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory shadow-admin-pop sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[370px]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-admin-line px-4 py-3">
                  <div>
                    <p className="font-display text-base font-semibold text-admin-ink">
                      Notifications
                    </p>
                    <p className="text-[11px] text-admin-muted">
                      {unreadCount > 0
                        ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                        : "You're all caught up"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleMarkAll()}
                    disabled={markingAll || unreadCount === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-admin-forest transition-colors hover:bg-admin-forest-soft focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45"
                  >
                    <CheckCheck aria-hidden="true" className="size-3.5" />
                    {markingAll ? "Marking…" : "Mark all read"}
                  </button>
                </div>

                <div className="admin-scroll max-h-[min(60vh,380px)] overflow-y-auto">
                  {notificationsQuery.isLoading && !notificationsQuery.data ? (
                    <div
                      className="space-y-2 p-3"
                      role="status"
                      aria-label="Loading notifications"
                    >
                      {Array.from({ length: 3 }).map((_, index) => (
                        <div key={index} className="flex gap-3 rounded-xl p-2">
                          <div className="size-8 shrink-0 animate-pulse rounded-full bg-admin-line/60" />
                          <div className="flex-1 space-y-2 py-0.5">
                            <div className="h-3 w-2/3 animate-pulse rounded bg-admin-line/60" />
                            <div className="h-3 w-full animate-pulse rounded bg-admin-line/50" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : notificationsQuery.error ? (
                    <div className="px-4 py-6 text-center">
                      <p className="text-sm text-admin-muted">
                        {notificationsQuery.error}
                      </p>
                      <button
                        type="button"
                        onClick={notificationsQuery.refresh}
                        className="mt-2 text-xs font-semibold text-admin-forest underline-offset-4 hover:underline"
                      >
                        Try again
                      </button>
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
                        <Bell aria-hidden="true" className="size-4" />
                      </span>
                      <p className="mt-2 text-sm font-semibold text-admin-ink">
                        No notifications yet
                      </p>
                      <p className="mt-0.5 text-xs text-admin-muted">
                        Booking and payment updates will appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-admin-line/70">
                      {notifications.map((notification) => {
                        const isMarking = markingId === notification.id
                        return (
                          <li key={notification.id}>
                            <button
                              type="button"
                              onClick={() => void handleMarkOne(notification)}
                              disabled={isMarking}
                              className={cn(
                                "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors focus-visible:bg-admin-cream focus-visible:outline-none",
                                notification.isRead
                                  ? "bg-admin-ivory hover:bg-admin-cream/50"
                                  : "bg-admin-forest-soft/40 hover:bg-admin-forest-soft/70"
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full",
                                  notification.isRead
                                    ? "bg-admin-cream text-admin-muted"
                                    : "bg-admin-forest text-admin-cream"
                                )}
                              >
                                <NotificationTypeIcon type={notification.type} />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="flex items-start justify-between gap-2">
                                  <span
                                    className={cn(
                                      "text-[13px] leading-snug",
                                      notification.isRead
                                        ? "font-medium text-admin-ink"
                                        : "font-semibold text-admin-ink"
                                    )}
                                  >
                                    {notification.title}
                                  </span>
                                  {!notification.isRead ? (
                                    <span
                                      aria-label="Unread"
                                      className="mt-1.5 size-2 shrink-0 rounded-full bg-admin-orange"
                                    />
                                  ) : null}
                                </span>
                                <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-admin-muted">
                                  {notification.message}
                                </span>
                                <span className="mt-1 block text-[10.5px] text-admin-muted/85">
                                  {isMarking
                                    ? "Marking as read…"
                                    : formatRelativeTime(notification.createdAt)}
                                </span>
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          <span
            aria-hidden="true"
            className="mx-1 hidden h-8 w-px bg-admin-line sm:block"
          />

          {/* Profile menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open)
                setNotificationsOpen(false)
              }}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              aria-label="Open manager menu"
              className="flex items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-admin-cream focus-visible:ring-4 focus-visible:ring-admin-forest/15 focus-visible:outline-none sm:pr-2.5"
            >
              <Avatar
                name={user.name}
                image={user.image}
                size="md"
                className="shadow-[0_4px_12px_-6px_rgba(23,43,37,0.5)] ring-2 ring-white"
              />
              <span className="hidden min-w-0 text-left leading-tight sm:block">
                <span className="block max-w-[140px] truncate text-[13px] font-semibold text-admin-ink">
                  {user.name}
                </span>
                <span className="block text-[11px] text-admin-muted">
                  {managerBrand.roleLabel}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "hidden size-4 text-admin-muted transition-transform sm:block",
                  profileOpen && "rotate-180"
                )}
              />
            </button>

            {profileOpen ? (
              <div
                role="menu"
                aria-label="Manager menu"
                className="absolute top-full right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-admin-line bg-admin-ivory p-1.5 shadow-admin-pop"
              >
                <div className="px-3 py-2.5">
                  <p className="truncate text-sm font-semibold text-admin-ink">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-admin-muted">
                    {user.email}
                  </p>
                  <StatusBadge tone="orange" className="mt-2">
                    {managerBrand.roleLabel}
                  </StatusBadge>
                </div>
                <div className="my-1 h-px bg-admin-line" />
                <Link
                  href={managerRoutes.overview}
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-admin-ink transition-colors hover:bg-admin-cream focus-visible:bg-admin-cream focus-visible:outline-none"
                >
                  <LayoutDashboard
                    aria-hidden="true"
                    className="size-4 text-admin-muted"
                  />
                  Overview
                </Link>
                <Link
                  href={managerRoutes.profile}
                  role="menuitem"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-admin-ink transition-colors hover:bg-admin-cream focus-visible:bg-admin-cream focus-visible:outline-none"
                >
                  <Store aria-hidden="true" className="size-4 text-admin-muted" />
                  Business Profile
                </Link>
                <div className="my-1 h-px bg-admin-line" />
                <button
                  type="button"
                  role="menuitem"
                  disabled={logoutPending}
                  onClick={() => {
                    setProfileOpen(false)
                    void logout()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#b33838] transition-colors hover:bg-[#fdeceb] focus-visible:bg-[#fdeceb] focus-visible:outline-none disabled:opacity-60"
                >
                  <LogOut aria-hidden="true" className="size-4" />
                  {logoutPending ? "Signing out…" : "Logout"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
