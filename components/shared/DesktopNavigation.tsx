"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "@base-ui/react/menu"
import { ArrowRight, ChevronDown } from "lucide-react"

import {
  menuItemClassName,
  menuPopupClassName,
  menuPositionerClassName,
} from "@/components/shared/menu-styles"
import {
  isNavItemActive,
  viewAllPackagesLink,
} from "@/constants/navigation"
import { cn } from "@/lib/utils"
import type { NavItem } from "@/types/navigation"

export interface DesktopNavigationProps {
  items: NavItem[]
  className?: string
}

const linkClassName = cn(
  "group relative inline-flex h-10 cursor-pointer items-center gap-1 rounded-md",
  "text-sm font-medium tracking-[0.01em] whitespace-nowrap outline-none",
  "transition-colors duration-200",
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green"
)

/** Animated underline shared by every top-level navigation entry. */
function NavUnderline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left rounded-full",
        "transition-[scale,background-color] duration-300 ease-out motion-reduce:transition-none",
        active
          ? "scale-x-100 bg-brand-green"
          : "scale-x-0 bg-brand-terracotta group-hover:scale-x-100 group-data-[popup-open]:scale-x-100"
      )}
    />
  )
}

/**
 * Desktop navigation links (lg and up). Client-side only because it needs the
 * active pathname and the Base UI dropdown menu for "Catering Services".
 */
export function DesktopNavigation({
  items,
  className,
}: DesktopNavigationProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Main navigation"
      className={cn("hidden lg:block", className)}
    >
      <ul className="flex items-center gap-7 xl:gap-10">
        {items.map((item) => {
          const active = isNavItemActive(pathname, item.href)
          const stateClassName = active
            ? "font-semibold text-brand-green"
            : "text-brand-ink hover:text-brand-terracotta"

          if (!item.children?.length) {
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(linkClassName, stateClassName)}
                >
                  {item.label}
                  <NavUnderline active={active} />
                </Link>
              </li>
            )
          }

          return (
            <li key={item.href}>
              <Menu.Root>
                <Menu.Trigger
                  openOnHover
                  delay={80}
                  closeDelay={140}
                  aria-current={active ? "page" : undefined}
                  className={cn(linkClassName, stateClassName)}
                >
                  {item.label}
                  <ChevronDown
                    aria-hidden="true"
                    strokeWidth={2.25}
                    className="size-3.5 transition-transform duration-200 group-data-[popup-open]:rotate-180 motion-reduce:transition-none"
                  />
                  <NavUnderline active={active} />
                </Menu.Trigger>

                <Menu.Portal>
                  <Menu.Positioner
                    sideOffset={8}
                    align="center"
                    className={menuPositionerClassName}
                  >
                    <Menu.Popup
                      aria-label={item.label}
                      className={cn(menuPopupClassName, "min-w-[232px]")}
                    >
                      {item.children.map((child) => (
                        <Menu.LinkItem
                          key={child.href}
                          render={<Link href={child.href} />}
                          closeOnClick
                          className={menuItemClassName}
                        >
                          {child.label}
                        </Menu.LinkItem>
                      ))}

                      <Menu.Separator className="my-1.5 h-px bg-brand-border" />

                      <Menu.LinkItem
                        render={<Link href={viewAllPackagesLink.href} />}
                        closeOnClick
                        className={cn(
                          menuItemClassName,
                          "group/item justify-between font-semibold text-brand-green"
                        )}
                      >
                        {viewAllPackagesLink.label}
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform duration-200 group-data-[highlighted]/item:translate-x-0.5"
                        />
                      </Menu.LinkItem>
                    </Menu.Popup>
                  </Menu.Positioner>
                </Menu.Portal>
              </Menu.Root>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
