"use client"

import Link from "next/link"
import { Menu } from "@base-ui/react/menu"
import { LayoutDashboard, LogOut, UserRound } from "lucide-react"

import {
  menuItemClassName,
  menuPopupClassName,
  menuPositionerClassName,
} from "@/components/shared/menu-styles"
import {
  accountMenuLabels,
  accountNavItems,
  authLinks,
} from "@/constants/navigation"
import {
  useAuthSession,
  type AuthUser,
} from "@/hooks/use-auth-session"
import { cn } from "@/lib/utils"
import type { AccountIconName } from "@/types/navigation"

const baseAuthButtonClassName = cn(
  "inline-flex h-10 cursor-pointer items-center justify-center rounded-lg px-5",
  "text-sm font-semibold whitespace-nowrap",
  "transition-[color,background-color,border-color,box-shadow,translate] duration-200",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
  "active:translate-y-px"
)

/** Brand button styling shared by the desktop Navbar and mobile menu. */
export const authButtonClassNames = {
  login: cn(
    baseAuthButtonClassName,
    "border border-brand-green bg-white text-brand-green-dark",
    "hover:bg-brand-green hover:text-white"
  ),
  register: cn(
    baseAuthButtonClassName,
    "bg-brand-terracotta text-white shadow-[0_8px_18px_-8px_rgba(217,119,69,0.7)]",
    "hover:bg-brand-terracotta-dark"
  ),
} as const

const accountIcons: Record<AccountIconName, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  profile: UserRound,
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  return initials || "CP"
}

interface UserAvatarProps {
  user: AuthUser
  className?: string
}

function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full",
        "bg-brand-green text-sm font-semibold text-brand-cream ring-1 ring-brand-green/15 select-none",
        className
      )}
    >
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- avatar URL comes from the auth provider at runtime
        <img
          src={user.image}
          alt=""
          className="size-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        getInitials(user.name)
      )}
    </span>
  )
}

export interface AuthActionsProps {
  user: AuthUser | null
  isPending: boolean
  onSignOut: () => void | Promise<void>
  /** `mobile` renders the controls for the mobile navigation panel. */
  variant?: "desktop" | "mobile"
  /** Called after any auth link is selected (used to close the mobile menu). */
  onNavigate?: () => void
  className?: string
}

/**
 * Presentational authentication controls: Login/Register when signed out, a
 * profile menu when signed in. Purely driven by props so it can be reused in
 * the desktop Navbar and the mobile panel.
 */
export function AuthActions({
  user,
  isPending,
  onSignOut,
  variant = "desktop",
  onNavigate,
  className,
}: AuthActionsProps) {
  const isMobile = variant === "mobile"

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex items-center gap-2.5",
          isMobile && "w-full",
          className
        )}
      >
        <span
          className={cn(
            "h-10 rounded-lg bg-brand-border/70 motion-safe:animate-pulse",
            isMobile ? "flex-1" : "w-[76px]"
          )}
        />
        <span
          className={cn(
            "h-10 rounded-lg bg-brand-border/70 motion-safe:animate-pulse",
            isMobile ? "flex-1" : "w-[88px]"
          )}
        />
      </div>
    )
  }

  if (!user) {
    return (
      <div
        className={cn(
          "flex items-center gap-2.5",
          isMobile && "w-full",
          className
        )}
      >
        <Link
          href={authLinks.login.href}
          onClick={onNavigate}
          className={cn(
            authButtonClassNames.login,
            isMobile && "h-11 flex-1"
          )}
        >
          {authLinks.login.label}
        </Link>
        <Link
          href={authLinks.register.href}
          onClick={onNavigate}
          className={cn(
            authButtonClassNames.register,
            isMobile && "h-11 flex-1"
          )}
        >
          {authLinks.register.label}
        </Link>
      </div>
    )
  }

  if (isMobile) {
    return (
      <div className={cn("w-full", className)}>
        <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-cream/60 p-3">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-brand-ink">
              {user.name}
            </p>
            <p className="truncate text-xs text-brand-muted">{user.email}</p>
          </div>
        </div>

        <ul className="mt-3 space-y-1">
          {accountNavItems.map((item) => {
            const Icon = accountIcons[item.icon]

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  className="flex h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium text-brand-ink transition-colors hover:bg-brand-cream hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green"
                >
                  <Icon aria-hidden="true" className="size-[18px]" />
                  {item.label}
                </Link>
              </li>
            )
          })}
          <li>
            <button
              type="button"
              onClick={() => {
                void onSignOut()
              }}
              className="flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-[15px] font-medium text-brand-terracotta-dark transition-colors hover:bg-brand-cream focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green"
            >
              <LogOut aria-hidden="true" className="size-[18px]" />
              {accountMenuLabels.logout}
            </button>
          </li>
        </ul>
      </div>
    )
  }

  return (
    <div className={cn("flex items-center", className)}>
      <Menu.Root>
        <Menu.Trigger
          aria-label={accountMenuLabels.trigger}
          className="inline-flex cursor-pointer items-center justify-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green data-[popup-open]:ring-2 data-[popup-open]:ring-brand-green/45"
        >
          <UserAvatar user={user} />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner
            sideOffset={12}
            align="end"
            className={menuPositionerClassName}
          >
            <Menu.Popup
              aria-label={accountMenuLabels.menu}
              className={cn(menuPopupClassName, "min-w-[232px]")}
            >
              <div className="border-b border-brand-border px-3 pt-1.5 pb-3">
                <p className="truncate text-sm font-semibold text-brand-ink">
                  {user.name}
                </p>
                <p className="truncate text-xs text-brand-muted">
                  {user.email}
                </p>
              </div>

              <div className="py-1.5" role="group" aria-label={accountMenuLabels.navigation}>
                {accountNavItems.map((item) => {
                  const Icon = accountIcons[item.icon]

                  return (
                    <Menu.LinkItem
                      key={item.href}
                      render={<Link href={item.href} />}
                      closeOnClick
                      className={menuItemClassName}
                    >
                      <Icon aria-hidden="true" className="size-[18px]" />
                      {item.label}
                    </Menu.LinkItem>
                  )
                })}
              </div>

              <div className="border-t border-brand-border pt-1.5">
                <Menu.Item
                  onClick={() => {
                    void onSignOut()
                  }}
                  className={cn(
                    menuItemClassName,
                    "w-full text-left text-brand-terracotta-dark data-[highlighted]:bg-brand-terracotta/10 data-[highlighted]:text-brand-terracotta-dark"
                  )}
                >
                  <LogOut aria-hidden="true" className="size-[18px]" />
                  {accountMenuLabels.logout}
                </Menu.Item>
              </div>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </div>
  )
}

export interface NavbarAuthProps {
  className?: string
}

/**
 * Desktop Navbar authentication area. Reads the session from the single
 * integration point (`useAuthSession`) and renders the shared `AuthActions`.
 */
export function NavbarAuth({ className }: NavbarAuthProps) {
  const { user, isPending, signOut } = useAuthSession()

  return (
    <AuthActions
      user={user}
      isPending={isPending}
      onSignOut={signOut}
      className={className}
    />
  )
}
