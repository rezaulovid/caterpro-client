"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, Menu, X } from "lucide-react"

import { Logo } from "@/components/shared/Logo"
import { AuthActions } from "@/components/shared/NavbarAuth"
import {
  isNavItemActive,
  siteConfig,
  viewAllPackagesLink,
} from "@/constants/navigation"
import { useAuthSession } from "@/hooks/use-auth-session"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/navigation"

export interface MobileNavigationProps {
  items: NavItem[]
  className?: string
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",")

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)"

function getSubmenuId(href: string): string {
  return `mobile-submenu-${href.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}`
}

/**
 * Mobile menu: a hamburger trigger plus a slide-in navigation panel.
 *
 * Accessibility: the panel is a modal dialog (`aria-modal`), locks page
 * scroll, traps Tab focus, closes on Escape / backdrop click / link selection,
 * and returns focus to the hamburger button when it closes. While closed the
 * panel is `inert` so its links are not reachable by keyboard.
 */
export function MobileNavigation({ items, className }: MobileNavigationProps) {
  const pathname = usePathname()
  const { user, isPending, signOut } = useAuthSession()

  const [open, setOpen] = useState(false)
  const [expandedHref, setExpandedHref] = useState<string | null>(null)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef(false)

  const closeMenu = () => setOpen(false)

  // Lock scroll, move focus into the panel, trap Tab, close on Escape.
  useEffect(() => {
    if (!open) return

    const panel = panelRef.current
    const { body } = document
    const previousOverflow = body.style.overflow
    body.style.overflow = "hidden"
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        setOpen(false)
        return
      }

      if (event.key !== "Tab" || !panel) return

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((element) => !element.closest("[inert]"))

      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const activeElement = document.activeElement
      const focusIsOutside = !panel.contains(activeElement)

      if (event.shiftKey && (activeElement === first || focusIsOutside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (activeElement === last || focusIsOutside)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      body.style.overflow = previousOverflow
      restoreFocusRef.current = true
    }
  }, [open])

  // Return focus to the hamburger button after the panel closes.
  useEffect(() => {
    if (!open && restoreFocusRef.current) {
      restoreFocusRef.current = false
      triggerRef.current?.focus()
    }
  }, [open])

  // Close the panel if the viewport grows into the desktop layout.
  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY)
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpen(false)
        setExpandedHref(null)
      }
    }

    mediaQuery.addEventListener("change", handleChange)
    return () => mediaQuery.removeEventListener("change", handleChange)
  }, [])

  return (
    <div className={cn("flex items-center lg:hidden", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-brand-ink transition-colors duration-200 hover:bg-brand-cream hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
      >
        <Menu aria-hidden="true" className="size-6" strokeWidth={1.9} />
      </button>

      <div
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        {/* Backdrop */}
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className={cn(
            "absolute inset-0 bg-brand-green-dark/55 transition-opacity duration-300 ease-out motion-reduce:transition-none",
            open ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Panel */}
        <div
          ref={panelRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(22rem,calc(100vw-2.5rem))] max-w-full flex-col bg-white text-brand-ink",
            "shadow-[-24px_0_60px_-28px_rgba(18,56,47,0.55)]",
            "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            open ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex items-center justify-between border-b border-brand-border px-5 py-3.5">
            <Logo onClick={closeMenu} />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-brand-ink transition-colors duration-200 hover:bg-brand-cream hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
            <nav aria-label="Mobile navigation">
              <ul className="space-y-1">
                {items.map((item) => {
                  const active = isNavItemActive(pathname, item.href)

                  if (!item.children?.length) {
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex h-12 items-center justify-between rounded-lg px-3 text-base font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green",
                            active
                              ? "bg-brand-cream text-brand-green"
                              : "text-brand-ink hover:bg-brand-cream hover:text-brand-green"
                          )}
                        >
                          {item.label}
                          {active && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-brand-terracotta"
                            />
                          )}
                        </Link>
                      </li>
                    )
                  }

                  const isExpanded = expandedHref === item.href
                  const submenuId = getSubmenuId(item.href)
                  const submenuItems = [...item.children, viewAllPackagesLink]

                  return (
                    <li key={item.href}>
                      <div
                        className={cn(
                          "flex items-center rounded-lg transition-colors duration-200",
                          active
                            ? "bg-brand-cream"
                            : "hover:bg-brand-cream/70"
                        )}
                      >
                        <Link
                          href={item.href}
                          onClick={closeMenu}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex h-12 min-w-0 flex-1 items-center gap-2 rounded-lg px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green",
                            active ? "text-brand-green" : "text-brand-ink"
                          )}
                        >
                          {item.label}
                          {active && (
                            <span
                              aria-hidden="true"
                              className="size-1.5 rounded-full bg-brand-terracotta"
                            />
                          )}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedHref(isExpanded ? null : item.href)
                          }
                          aria-expanded={isExpanded}
                          aria-controls={submenuId}
                          aria-label={`${isExpanded ? "Hide" : "Show"} ${item.label} options`}
                          className="mr-1 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-brand-ink transition-colors duration-200 hover:bg-white hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green"
                        >
                          <ChevronDown
                            aria-hidden="true"
                            className={cn(
                              "size-4 transition-transform duration-200 motion-reduce:transition-none",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>
                      </div>

                      <div
                        className={cn(
                          "grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none",
                          isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        )}
                      >
                        <div className="overflow-hidden">
                          <ul
                            id={submenuId}
                            inert={!isExpanded}
                            className="mt-1 mb-2 ml-4 space-y-0.5 border-l border-brand-border pl-3"
                          >
                            {submenuItems.map((child) => {
                              const isLast = child.href === viewAllPackagesLink.href

                              return (
                                <li key={child.href}>
                                  <Link
                                    href={child.href}
                                    onClick={closeMenu}
                                    className={cn(
                                      "flex h-10 items-center rounded-md px-2.5 text-sm transition-colors duration-200 hover:bg-brand-cream hover:text-brand-green focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-green",
                                      isLast
                                        ? "font-semibold text-brand-green"
                                        : "text-brand-ink/85"
                                    )}
                                  >
                                    {child.label}
                                  </Link>
                                </li>
                              )
                            })}
                          </ul>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </nav>

            <div className="my-5 h-px bg-brand-border" />

            <AuthActions
              variant="mobile"
              user={user}
              isPending={isPending}
              onSignOut={signOut}
              onNavigate={closeMenu}
            />
          </div>

          <div className="border-t border-brand-border bg-brand-cream/60 px-5 py-4">
            <p className="font-display text-[15px] leading-snug font-medium text-brand-green">
              {siteConfig.tagline}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
